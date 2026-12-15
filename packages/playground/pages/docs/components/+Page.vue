<script setup lang="ts">
import CodeBlock from '#/components/CodeBlock.vue';
import DocsPageHeader from '#/components/DocsPageHeader.vue';
import { useDocsContext } from '#/lib/docs-context';

const {
  componentHeading,
  componentNames,
  docs,
  docsAnchorHref,
  docsDefaultValues: defaultValues,
  eventPayload,
  isCore,
  isVue,
  scrollbarExample,
  scrollbarExampleHref,
} = useDocsContext();
</script>

<template>
  <DocsPageHeader
    title="Components"
    description="VirtualScroll, VirtualScrollTable, VirtualScrollMasonry and VirtualScrollBar."
  >
    <!-- 5. VirtualScroll Component -->
    <section id="virtual-scroll">
      <h2 class="docs-section-header">
        <a href="#virtual-scroll" :aria-label="`Link to ${ docs.component.heading } section`">
          {{ docs.component.heading }}
        </a>
      </h2>
      <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-8">
        <p v-html="docs.component.description" />
        <p v-if="docs.component.note" class="mt-4" v-html="docs.component.note" />
        <p v-if="!isVue" class="mt-4 text-xs opacity-70">
          Shared prop names are listed below; the selected framework surface is shown in the
          <a href="#slots" class="link link-primary">rendering surfaces</a> and
          <a :href="docsAnchorHref('composables')" class="link link-primary">headless API</a> sections.
        </p>
      </div>

      <h3 id="props" class="docs-prop-header text-primary">
        <a href="#props" aria-label="Link to Props section">
          Props
        </a>
      </h3>

      <h4 id="core-configuration" class="docs-prop-subheader">
        <a href="#core-configuration" aria-label="Link to Core Configuration section">
          Core Configuration
        </a>
      </h4>
      <div class="docs-table-container mb-8 text-base-content/80">
        <table class="docs-table">
          <thead>
            <tr>
              <th class="w-1/4">Prop</th>
              <th class="w-1/4">Type</th>
              <th class="w-1/6">Default</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code class="docs-prop-name">items</code></td>
              <td><code>T[]</code></td>
              <td>-</td>
              <td>The array of items to render. Required. Entries may be <code>undefined</code> (e.g. <code>new Array(n)</code> for index-only lists): every index in range renders and the item renderer's <code>item</code> is <code>undefined</code> for holes; only the visible window is ever accessed. Sizes follow the item they were measured on: appends and prepends keep them, removals, reorders and replacements re-measure and keep the first visible row in place.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">itemSize</code></td>
              <td><code>num | arr | fn | null</code></td>
              <td><code>{{ defaultValues.itemSize }}</code> (estimate)</td>
              <td>Fixed size, circular array pattern, or function. Omit it (or pass <code>0</code>/<code>null</code>) to measure rows automatically from the DOM; <code>defaultItemSize</code> is only the pre-measure estimate. See the <a :href="docsAnchorHref('sizing-guide')" class="link">Sizing Guide</a>.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">direction</code></td>
              <td><code>'vertical' | 'horizontal' | 'both'</code></td>
              <td><code>'vertical'</code></td>
              <td>The scroll direction.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">gap</code></td>
              <td><code>number</code></td>
              <td><code>0</code></td>
              <td>Spacing between items (vertical or horizontal).</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h4 id="grid-configuration" class="docs-prop-subheader">
        <a href="#grid-configuration" aria-label="Link to Grid Configuration (only for direction=&quot;both&quot;) section">
          Grid Configuration <span class="text-xs normal-case opacity-60">(only for direction="both")</span>
        </a>
      </h4>
      <div class="docs-table-container mb-8 text-base-content/80">
        <table class="docs-table">
          <thead>
            <tr>
              <th class="w-1/4">Prop</th>
              <th class="w-1/4">Type</th>
              <th class="w-1/6">Default</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code class="docs-prop-name">columnCount</code></td>
              <td><code>number</code></td>
              <td><code>0</code></td>
              <td>Number of columns for grid mode.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">columnWidth</code></td>
              <td><code>num | arr | fn | null</code></td>
              <td><code>{{ defaultValues.columnWidth }}</code> (estimate)</td>
              <td>Width for columns in grid mode (fixed, array pattern, or function). Omit it (or pass <code>0</code>/<code>null</code>) to measure columns; <code>defaultColumnWidth</code> is only the pre-measure estimate.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">columnGap</code></td>
              <td><code>number</code></td>
              <td><code>0</code></td>
              <td>Spacing between columns.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h4 id="features-behavior" class="docs-prop-subheader">
        <a href="#features-behavior" aria-label="Link to Features & Behavior section">
          Features & Behavior
        </a>
      </h4>
      <div class="docs-table-container mb-8 text-base-content/80">
        <table class="docs-table">
          <thead>
            <tr>
              <th class="w-1/4">Prop</th>
              <th class="w-1/4">Type</th>
              <th class="w-1/6">Default</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code class="docs-prop-name">stickyIndices</code></td>
              <td><code>number[]</code></td>
              <td><code>[]</code></td>
              <td>Indices of items that should remain sticky. When <code>stickyHeader</code> or <code>stickyFooter</code> are enabled, they stick below or above them.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">stickyHeader</code> / <code class="docs-prop-name">stickyFooter</code></td>
              <td><code>boolean</code></td>
              <td><code>false</code></td>
              <td>If true, the header or footer size is measured and added to padding. Sticky <code>stickyIndices</code> items align below or above them.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">ssrRange</code></td>
              <td><code>{start, end, ...}</code></td>
              <td>-</td>
              <td>Range of items to pre-render. See <a :href="docsAnchorHref('ssr-support')" class="link">SSR Support</a>.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">loading</code></td>
              <td><code>boolean</code></td>
              <td><code>false</code></td>
              <td>While <code>true</code>, reveals the loading content/slot (it stays mounted when provided and is hidden via CSS while <code>false</code>) and suppresses repeated <code>load</code> events.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">loadDistance</code></td>
              <td><code>number</code></td>
              <td><code>200</code></td>
              <td>Distance from the end to trigger the <code>load</code> event.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">snap</code></td>
              <td><code>bool | <a :href="docsAnchorHref('snap-modes')" class="link link-primary">SnapMode</a></code></td>
              <td><code>false</code></td>
              <td>Automatically align to nearest item after scroll stops. See <a :href="docsAnchorHref('snap-modes')" class="link link-primary font-bold">SnapMode</a>.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">virtualScrollbar</code></td>
              <td><code>boolean</code></td>
              <td><code>false</code></td>
              <td>Whether to force the use of virtual scrollbars. Enabled automatically for massive lists, and disabled when <code>window</code> or <code>body</code> is the container.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">restoreScrollOnPrepend</code></td>
              <td><code>boolean</code></td>
              <td><code>false</code></td>
              <td>Keep the scroll position when items are added to the top.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">container</code></td>
              <td><code>HTMLElement | Window</code></td>
              <td><code>hostRef</code></td>
              <td>The scrollable container. Defaults to the component's root element. Pass <code>window</code> or <code>document.body</code> to scroll the page.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">initialScrollIndex</code></td>
              <td><code>number</code></td>
              <td>-</td>
              <td>Index to jump to on mount.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">initialScrollAlign</code></td>
              <td><code><a :href="docsAnchorHref('alignments')" class="link link-primary">ScrollAlignment</a> | <a :href="docsAnchorHref('scroll-alignment-options')" class="link link-primary">Options</a></code></td>
              <td><code>'start'</code></td>
              <td>Alignment for initial index.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h4 id="accessibility-2" class="docs-prop-subheader">
        <a href="#accessibility-2" aria-label="Link to Accessibility section">
          Accessibility
        </a>
      </h4>
      <div class="docs-table-container mb-8 text-base-content/80">
        <table class="docs-table">
          <thead>
            <tr>
              <th class="w-1/4">Prop</th>
              <th class="w-1/4">Type</th>
              <th class="w-1/6">Default</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code class="docs-prop-name">role</code></td>
              <td><code>string</code></td>
              <td><code>'list' | 'grid'</code></td>
              <td>ARIA role for the container. Automatically detected based on direction.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">keyboardActivation</code></td>
              <td><code>'auto' | 'item' | 'viewport'</code></td>
              <td><code>'auto'</code></td>
              <td>How the keyboard interacts with the content. <code>'auto'</code> uses the roving item model for the roles that publish an active descendant (<code>listbox</code>, <code>menu</code>, <code>tree</code>) and viewport scrolling for everything else, including the <code>grid</code> role a two-axis list defaults to. <code>'item'</code> always tracks an active item, <code>'viewport'</code> never does. See <a href="#keyboard-navigation" class="link link-primary">Keyboard Navigation</a>.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">ariaLabel</code></td>
              <td><code>string</code></td>
              <td>-</td>
              <td>Accessible label for the scroll container.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">ariaLabelledby</code></td>
              <td><code>string</code></td>
              <td>-</td>
              <td>ID of the element that labels the scroll container.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">itemRole</code></td>
              <td><code>string</code></td>
              <td>-</td>
              <td>ARIA role for each item. Set to <code>'none'</code> to manually apply roles using <code><a :href="docsAnchorHref('method-getitemariaprops')" class="link link-primary">getItemAriaProps</a></code>.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h4 id="scroll-alignment" class="docs-prop-subheader text-primary">
        <a href="#scroll-alignment" aria-label="Link to ScrollAlignment section">
          ScrollAlignment
        </a>
      </h4>
      <div class="prose prose-sm mb-4 text-base-content/70">
        <p>Controls the item's final position in the viewport: <code>'start' | 'center' | 'end' | 'auto'</code>.</p>
      </div>

      <h4 id="advanced-performance" class="docs-prop-subheader">
        <a href="#advanced-performance" aria-label="Link to Advanced & Performance section">
          Advanced & Performance
        </a>
      </h4>
      <div class="docs-table-container mb-8 text-base-content/80">
        <table class="docs-table">
          <thead>
            <tr>
              <th class="w-1/4">Prop</th>
              <th class="w-1/4">Type</th>
              <th class="w-1/6">Default</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code class="docs-prop-name">containerTag</code></td>
              <td><code>string</code></td>
              <td><code>'div'</code></td>
              <td>HTML tag for the scroll container, e.g. for semantic list markup. For tabular data use the table component.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">wrapperTag</code></td>
              <td><code>string</code></td>
              <td><code>'div'</code></td>
              <td>HTML tag for the items wrapper. Combine <code>'ul'</code>/<code>'ol'</code> with <code>itemTag: 'li'</code> for semantic lists. Tables should use the table component.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">itemTag</code></td>
              <td><code>string</code></td>
              <td><code>'div'</code></td>
              <td>HTML tag for each virtualized item (e.g. <code>'li'</code>). For table rows use the table component.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">headerTag</code></td>
              <td><code>string</code></td>
              <td><code>'div'</code></td>
              <td>HTML tag for the header renderer's wrapper (e.g. <code>'header'</code>). Tables use the table component, whose header renders the <code>&lt;thead&gt;</code>.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">footerTag</code></td>
              <td><code>string</code></td>
              <td><code>'div'</code></td>
              <td>HTML tag for the footer renderer's wrapper (e.g. <code>'footer'</code>). Tables use the table component, whose footer renders the <code>&lt;tfoot&gt;</code>.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">scrollPaddingStart</code> / <code class="docs-prop-name">End</code></td>
              <td><code>num | {x, y}</code></td>
              <td><code>0</code></td>
              <td>Additional padding for scroll offsets.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">bufferBefore</code> / <code class="docs-prop-name">bufferAfter</code></td>
              <td><code>number</code></td>
              <td><code>{{ defaultValues.buffer }}</code></td>
              <td>Number of items to render outside the viewport.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">defaultItemSize</code></td>
              <td><code>number</code></td>
              <td><code>{{ defaultValues.itemSize }}</code></td>
              <td>Estimated size for items before measurement.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">defaultColumnWidth</code></td>
              <td><code>number</code></td>
              <td><code>{{ defaultValues.columnWidth }}</code></td>
              <td>Estimated width for columns before measurement.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">debug</code></td>
              <td><code>boolean</code></td>
              <td><code>false</code></td>
              <td>Enables debug mode (visible offsets and indices).</td>
            </tr>
          </tbody>
        </table>
        <div class="mt-4 text-xs opacity-60">
          * For a full list of props including advanced configuration, see the <a :href="docsAnchorHref('virtual-scroll-props')" class="link link-primary">VirtualScrollProps interface</a>.
        </div>
      </div>

      <h3 id="accessibility" class="docs-prop-header">
        <a href="#accessibility" aria-label="Link to Accessibility (ARIA) section">
          Accessibility (ARIA)
        </a>
      </h3>
      <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-8">
        <p>Roles and attributes are set automatically, so screen readers can follow the virtualized content: lists, grids and also <code>tree</code>, <code>listbox</code> and <code>menu</code> roles.</p>
        <p>With <a href="#props" class="link link-primary">keyboardActivation</a> in the item model - <code>'auto'</code> selects it for <code>listbox</code>, <code>menu</code> and <code>tree</code> - the container publishes <code>aria-activedescendant</code> pointing at the active item, and a polite live region announces the active position (<code>Item 21 of 100</code>) as it moves. <code>Enter</code>/<code>Space</code> and <code><a :href="docsAnchorHref('method-handleitemactivate')" class="link link-primary">handleItemActivate(index)</a></code> emit <code>itemActivate</code>. The attribute is set only while the active item is rendered; the index itself is kept and the reference returns when the item scrolls back into the window. When the list shrinks, the active index clamps to the last item. If a focused control inside a row unmounts, focus returns to the scroll container, unless another control already has focus.</p>
        <div class="docs-table-container">
          <table class="docs-table">
            <thead><tr><th>Role Prop</th><th>Default Item Role</th><th>Behavior</th></tr></thead>
            <tbody>
              <tr><td><code>list</code> (default)</td><td><code>listitem</code></td><td>Standard 1D list.</td></tr>
              <tr><td><code>grid</code></td><td><code>row</code></td><td>2D data grid or table.</td></tr>
              <tr><td><code>tree</code></td><td><code>treeitem</code></td><td>Hierarchical structure.</td></tr>
              <tr><td><code>listbox</code></td><td><code>option</code></td><td>Selectable list.</td></tr>
              <tr><td><code>menu</code></td><td><code>menuitem</code></td><td>Navigation menu.</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <h3 id="slots" class="docs-prop-header docs-prop-header--slots">
        <a href="#slots" :aria-label="`Link to ${ docs.render.heading } section`">
          {{ docs.render.heading }}
        </a>
      </h3>
      <template v-if="isVue">
        <div class="grid grid-cols-1 @4xl:grid-cols-2 gap-4 mb-10">
          <div class="docs-card docs-card--slot">
            <h4 class="font-bold text-accent mb-2">#item</h4>
            <p class="text-xs @4xl:text-sm opacity-90 mb-2">Scoped slot for individual items.</p>
            <ul class="text-xs opacity-80 list-disc ps-5 space-y-1 text-base-content/80">
              <li><code>item: T</code>: The data item from the source array (<code>undefined</code> for holes in sparse or index-only datasets).</li>
              <li><code>index: number</code>: The original 0-based index of the item.</li>
              <li><code>isSticky: boolean</code>: <code>true</code> if the item is configured to be sticky via <code>stickyIndices</code>.</li>
              <li><code>isStickyActive: boolean</code>: <code>true</code> if the item is currently stuck at the threshold.</li>
              <li><code>isStickyActiveX / Y: boolean</code>: <code>true</code> if the item is stuck at the horizontal or vertical threshold.</li>
              <li><code>isActive: boolean</code>: <code>true</code> for the item the keyboard navigation currently tracks as active (see <a href="#keyboard-navigation" class="link link-accent">Keyboard Navigation</a>). Nothing is active until the item model activates an item - the first arrow press does that - or <code><a :href="docsAnchorHref('method-setactiveindex')" class="link link-primary">setActiveIndex</a></code> / <code><a :href="docsAnchorHref('method-handleitemactivate')" class="link link-primary">handleItemActivate</a></code> select one explicitly.</li>
              <li><code>offset: { x, y }</code>: Calculated physical position in display units (DU).</li>
              <li><code>columnRange: <a :href="docsAnchorHref('column-range')" class="link link-accent">ColumnRange</a></code>: Precise indices and paddings for visible columns.</li>
              <li><code>getColumnWidth: (index: number) => number</code>: Helper to get the calculated width of any column.</li>
              <li><code>getItemAriaProps: (index: number) => object</code>: Helper to get ARIA attributes for an item (e.g. <code>role="listitem"</code>, <code>aria-posinset</code>).</li>
              <li><code>getCellAriaProps: (index: number) => object</code>: Helper to get ARIA attributes for a cell (e.g. <code>role="gridcell"</code>, <code>aria-colindex</code>).</li>
              <li><code>gap: number</code>: Vertical gap between items.</li>
              <li><code>columnGap: number</code>: Horizontal gap between columns.</li>
            </ul>
          </div>
          <div class="docs-card docs-card--slot">
            <h4 class="font-bold text-accent mb-2">#scrollbar</h4>
            <p class="text-xs @4xl:text-sm opacity-90 mb-2">Scoped slot for custom scrollbar implementation.</p>
            <ul class="text-xs opacity-80 list-disc ps-5 space-y-1 text-base-content/80">
              <li><code>axis: 'vertical' | 'horizontal'</code>: The scrollbar axis.</li>
              <li><code>positionPercent: number</code>: Current scroll position (0 to 1).</li>
              <li><code>viewportPercent: number</code>: Viewport as percentage of total size.</li>
              <li><code>thumbSizePercent: number</code>: Calculated thumb size (0 to 100).</li>
              <li><code>thumbPositionPercent: number</code>: Calculated thumb position (0 to 100).</li>
              <li><code>trackProps: object</code>: <a href="#scrollbar-slot-props" class="link link-accent">Attributes and listeners</a> for the track element.</li>
              <li><code>thumbProps: object</code>: <a href="#scrollbar-slot-props" class="link link-accent">Attributes and listeners</a> for the thumb element.</li>
              <li><code>isDragging: boolean</code>: Whether the thumb is currently being dragged.</li>
              <li>
                <code>scrollbarProps: object</code>: Grouped properties for <code>VirtualScrollbar</code>.
                <ul class="list-disc ps-5 mt-1">
                  <li><code>axis: 'vertical' | 'horizontal'</code></li>
                  <li><code>totalSize: number</code></li>
                  <li><code>position: number</code></li>
                  <li><code>viewportSize: number</code></li>
                  <li><code>scrollToOffset: (offset: number) => void</code></li>
                  <li><code>containerId: string</code></li>
                  <li><code>isRtl: boolean</code></li>
                  <li><code>ariaLabel: string</code></li>
                </ul>
              </li>
            </ul>
          </div>
          <div class="docs-card docs-card--slot">
            <h4 class="font-bold text-accent mb-2">#header / #footer</h4>
            <p class="text-xs @4xl:text-sm opacity-90">Content rendered above or below the virtualized items. Can be made sticky using the <code>stickyHeader</code> / <code>stickyFooter</code> props.</p>
          </div>
          <div class="docs-card docs-card--slot">
            <h4 class="font-bold text-accent mb-2">#loading</h4>
            <p class="text-xs @4xl:text-sm opacity-90">Always rendered when provided - hidden via the <code>virtual-scroll-loading--hidden</code> class (<code>visibility: hidden</code>) while <code>loading</code> is false - so it reserves its space and the <code>End</code> key can include its size in the scroll target. While <code>loading</code> is true, further <code>load</code> events are suppressed. Only provide the slot while a load is expected: once there is no more data, stop passing it (e.g. <code>v-if="hasMore"</code> on <code>&lt;template #loading&gt;</code>) so the reserved space disappears.</p>
          </div>
        </div>

        <section id="scrollbar-slot-props" class="mb-12">
          <h4 class="docs-prop-subheader text-accent">
            <a href="#scrollbar-slot-props" aria-label="Link to ScrollbarSlotProps section">
              ScrollbarSlotProps
            </a>
          </h4>
          <div class="prose prose-sm max-w-none mb-4 opacity-80 italic text-base-content/70">
            <p>Properties passed to the 'scrollbar' scoped slot.</p>
          </div>

          <CodeBlock
            class="docs-code-block mb-8"
            lang="vue"
            code="<template>
<VirtualScroll :items=&quot;items&quot; direction=&quot;both&quot; virtual-scrollbar>
  <template #scrollbar=&quot;{ trackProps, thumbProps, axis }&quot;>
    &amp;lt;!-- Vertical Track -->
    <div v-if=&quot;axis === 'vertical'&quot; v-bind=&quot;trackProps&quot; class=&quot;w-2 bg-base-300&quot;>
      <div v-bind=&quot;thumbProps&quot; class=&quot;bg-primary rounded&quot; />
    </div>

    &amp;lt;!-- Horizontal Track -->
    <div v-else v-bind=&quot;trackProps&quot; class=&quot;h-2 bg-base-300&quot;>
      <div v-bind=&quot;thumbProps&quot; class=&quot;bg-secondary rounded&quot; />
    </div>
  </template>
</VirtualScroll>
</template>"
          />

          <div class="docs-table-container text-base-content/80">
            <table class="docs-table">
              <thead>
                <tr><th class="w-1/4">Property</th><th class="w-1/4">Type</th><th>Description</th></tr>
              </thead>
              <tbody>
                <tr><td><code>axis</code></td><td><code>'vertical' | 'horizontal'</code></td><td>The scrollbar axis.</td></tr>
                <tr><td><code>positionPercent</code></td><td><code>number</code></td><td>Scroll position percentage (0-1).</td></tr>
                <tr><td><code>viewportPercent</code></td><td><code>number</code></td><td>Viewport percentage of total (0-1).</td></tr>
                <tr><td><code>thumbSizePercent</code></td><td><code>number</code></td><td>Calculated thumb size percentage (0-100).</td></tr>
                <tr><td><code>thumbPositionPercent</code></td><td><code>number</code></td><td>Calculated thumb position percentage (0-100).</td></tr>
                <tr><td><code>trackProps</code></td><td><code>Record&lt;string, unknown&gt;</code></td><td>Attributes/listeners for the track. Bind with <code>v-bind="trackProps"</code>. Includes <code>class</code> and <code>style</code>.</td></tr>
                <tr><td><code>thumbProps</code></td><td><code>Record&lt;string, unknown&gt;</code></td><td>Attributes/listeners for the thumb. Bind with <code>v-bind="thumbProps"</code>. Includes <code>class</code> and <code>style</code>.</td></tr>
                <tr><td><code>scrollbarProps</code></td><td><code>VirtualScrollbarProps</code></td><td>Grouped props for the <code>VirtualScrollbar</code> component: <code>axis</code>, <code>totalSize</code>, <code>position</code>, <code>viewportSize</code>, <code>scrollToOffset</code>, <code>containerId</code>, <code>isRtl</code>, <code>ariaLabel</code>. Useful for <code>&lt;VirtualScrollbar v-bind="scrollbarProps" /&gt;</code>.</td></tr>
                <tr><td><code>isDragging</code></td><td><code>boolean</code></td><td>Whether the thumb is currently being dragged.</td></tr>
              </tbody>
            </table>
          </div>
        </section>
      </template>

      <template v-else>
        <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-6">
          <p v-html="docs.render.description" />
        </div>
        <div class="grid grid-cols-1 @4xl:grid-cols-2 gap-4 mb-8">
          <div v-for="surface in docs.render.surfaces" :key="surface.title" class="docs-card docs-card--slot">
            <h4 class="font-bold text-accent mb-2">{{ surface.title }}</h4>
            <p class="text-xs @4xl:text-sm opacity-90" v-html="surface.description" />
          </div>
        </div>
        <CodeBlock
          v-if="docs.render.example"
          class="docs-code-block mb-10"
          :lang="docs.render.example.lang"
          :code="docs.render.example.code"
          plain
        />
      </template>

      <h3 id="events" class="docs-prop-header">
        <a href="#events" :aria-label="isCore ? 'Link to Engine Notifications section' : 'Link to Events section'">
          {{ isCore ? 'Engine Notifications' : 'Events' }}
        </a>
      </h3>
      <template v-if="isCore">
        <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-10">
          <p v-html="docs.events.note" />
        </div>
      </template>
      <template v-else>
        <p v-if="docs.events.note" class="text-xs @4xl:text-sm opacity-70 mb-4" v-html="docs.events.note" />
        <div class="docs-table-container mb-10 text-base-content/80">
          <table class="docs-table">
            <thead>
              <tr>
                <th>{{ docs.events.columnLabel }}</th>
                <th>Payload</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>{{ docs.events.names.scroll }}</code></td>
                <td><code><a :href="docsAnchorHref('scroll-details')" class="link link-primary">ScrollDetails&lt;T&gt;</a></code></td>
                <td>Fired on every scroll position change.</td>
              </tr>
              <tr>
                <td><code>{{ docs.events.names.load }}</code></td>
                <td><code>{{ eventPayload.load }}</code></td>
                <td v-html="eventPayload.loadDescription" />
              </tr>
              <tr>
                <td><code>{{ docs.events.names.itemActivate }}</code></td>
                <td><code>{{ eventPayload.itemActivate }}</code></td>
                <td>Fired when the active item is activated with <code>Enter</code>/<code>Space</code>, or from an explicit <a :href="docsAnchorHref('method-handleitemactivate')" class="link link-primary font-semibold">handleItemActivate(index)</a> call (e.g. a click in the item renderer). Only fired in the item activation model.</td>
              </tr>
              <tr>
                <td><code>{{ docs.events.names.visibleRangeChange }}</code></td>
                <td><code>{ start, end, colStart, colEnd }</code></td>
                <td>Fired when the set of rendered indices changes.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>

      <h3 id="keyboard-navigation" class="docs-prop-header">
        <a href="#keyboard-navigation" aria-label="Link to Keyboard Navigation section">
          Keyboard Navigation
        </a>
      </h3>
      <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-10">
        <p>
          The container is keyboard-accessible when focused (<code>tabindex="0"</code>). What the keys do depends on the
          activation model chosen by the <code>keyboardActivation</code> prop: with <code>'viewport'</code> they move the
          scroll position only and no item is tracked, while with <code>'item'</code> they move a roving active item,
          keep it in view and announce it through a polite live region (for example <code>Item 21 of 100</code>). The
          <code>'auto'</code> default picks the item model for the roles that publish an active descendant
          (<code>listbox</code>, <code>menu</code>, <code>tree</code>) and viewport scrolling for everything else. See
          <a href="#props" class="link link-primary">Props</a>.
        </p>
        <p class="mt-6"><strong>Viewport scrolling</strong> (<code>'viewport'</code>):</p>
        <div class="grid grid-cols-1 @4xl:grid-cols-2 @7xl:grid-cols-3 gap-4 not-prose mt-4">
          <div class="docs-kbd-item">
            <kbd class="docs-kbd">Home</kbd>
            <span class="docs-kbd-description">Scroll to the start (Index 0,0).</span>
          </div>
          <div class="docs-kbd-item">
            <kbd class="docs-kbd">End</kbd>
            <span class="docs-kbd-description">Scroll to the last row and column, including the loading content size when loading content is present.</span>
          </div>
          <div class="docs-kbd-item">
            <kbd class="docs-kbd">PgUp</kbd> / <kbd class="docs-kbd">PgDn</kbd>
            <span class="docs-kbd-description">Scroll by one full viewport: target is the first visible item minus one / the last visible item plus one.</span>
          </div>
          <div class="docs-kbd-item">
            <span class="flex gap-1">
              <kbd class="docs-kbd">↑</kbd>
              <kbd class="docs-kbd">↓</kbd>
            </span>
            <span class="docs-kbd-description">Scroll vertically by item height (respects <code>snap</code> mode).</span>
          </div>
          <div class="docs-kbd-item">
            <span class="flex gap-1">
              <kbd class="docs-kbd">←</kbd>
              <kbd class="docs-kbd">→</kbd>
            </span>
            <span class="docs-kbd-description">Scroll horizontally by column width (respects <code>snap</code> mode).</span>
          </div>
        </div>
        <p class="mt-6"><strong>Roving active item</strong> (<code>'item'</code>):</p>
        <div class="grid grid-cols-1 @4xl:grid-cols-2 @7xl:grid-cols-3 gap-4 not-prose mt-4">
          <div class="docs-kbd-item">
            <span class="flex gap-1">
              <kbd class="docs-kbd">↑</kbd>
              <kbd class="docs-kbd">↓</kbd>
              <kbd class="docs-kbd">←</kbd>
              <kbd class="docs-kbd">→</kbd>
            </span>
            <span class="docs-kbd-description">Move the active item by one along the scroll axis and scroll it back into view only when it left the viewport. The first press activates the first visible item without scrolling. In grid mode the active item is a row, so the inline arrows keep panning columns.</span>
          </div>
          <div class="docs-kbd-item">
            <kbd class="docs-kbd">Home</kbd> / <kbd class="docs-kbd">End</kbd>
            <span class="docs-kbd-description">Move the active item to the first or last item and keep it visible; the other axis is left untouched, so a multi-column list keeps its current column.</span>
          </div>
          <div class="docs-kbd-item">
            <kbd class="docs-kbd">PgUp</kbd> / <kbd class="docs-kbd">PgDn</kbd>
            <span class="docs-kbd-description">Move the active item one viewport up or down and keep it visible.</span>
          </div>
          <div class="docs-kbd-item">
            <kbd class="docs-kbd">Enter</kbd> / <kbd class="docs-kbd">Space</kbd>
            <span class="docs-kbd-description">Activate the active item, firing <a href="#events" class="link link-primary">itemActivate</a>. The same happens when you call <a :href="docsAnchorHref('method-handleitemactivate')" class="link link-primary">handleItemActivate(index)</a>, e.g. from a click in the item renderer.</span>
          </div>
        </div>
      </div>

      <h3 id="css-classes" class="docs-prop-header">
        <a href="#css-classes" aria-label="Link to CSS Classes section">
          CSS Classes
        </a>
      </h3>
      <div class="docs-table-container mb-10 text-base-content/80">
        <table class="docs-table">
          <thead>
            <tr>
              <th class="w-1/3">Class</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>.virtual-scroll-container</code></td>
              <td>The root scrollable container element.</td>
            </tr>
            <tr>
              <td><code>.virtual-scroll-wrapper</code></td>
              <td>Wraps rendered items and provides total scrollable dimensions.</td>
            </tr>
            <tr>
              <td><code>.virtual-scroll-item</code></td>
              <td>Applied to each individual rendered item. Use for general item styling.</td>
            </tr>
            <tr>
              <td><code>.virtual-scroll-header</code> / <code>.virtual-scroll-footer</code></td>
              <td>Containers for header and footer renderers.</td>
            </tr>
            <tr>
              <td><code>.virtual-scroll-loading</code></td>
              <td>Container for the loading renderer.</td>
            </tr>
            <tr>
              <td><code>.virtual-scroll-loading--hidden</code></td>
              <td>Applied to the loading renderer while <code>loading</code> is false: hides it with <code>visibility: hidden</code> while keeping its space (the loading content is always rendered when provided).</td>
            </tr>
            <tr>
              <td><code>.virtual-scroll--vertical</code> / <code>--horizontal</code> / <code>--both</code></td>
              <td>Direction modifiers applied to the root container.</td>
            </tr>
            <tr>
              <td><code>.virtual-scroll--hydrated</code></td>
              <td>Applied after client-side mount and hydration is complete.</td>
            </tr>
            <tr>
              <td><code>.virtual-scroll--window</code></td>
              <td>Applied when scrolling via the global window object.</td>
            </tr>
            <tr>
              <td><code>.virtual-scroll--table</code></td>
              <td>Applied by the table component.</td>
            </tr>
            <tr>
              <td><code>.virtual-scroll--sticky</code></td>
              <td>Applied to items that are currently stuck to the viewport edge.</td>
            </tr>
            <tr>
              <td><code>.virtual-scroll--debug</code></td>
              <td>Visible when <code>debug</code> prop is active.</td>
            </tr>
            <tr>
              <td><code>.virtual-scroll--hide-scrollbar</code></td>
              <td>Applied when virtual scrollbars are enabled or content is massive.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3 id="css-variables" class="docs-prop-header">
        <a href="#css-variables" aria-label="Link to CSS Variables section">
          CSS Variables
        </a>
      </h3>
      <div class="prose prose-sm max-w-none mb-6 opacity-80">
        <p>
          The standalone scrollbar component can be styled using the following CSS variables:
        </p>
      </div>
      <div class="docs-table-container mb-10 text-base-content/80">
        <table class="docs-table">
          <thead>
            <tr>
              <th class="w-1/3">Variable</th>
              <th>Default (Light/Dark)</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            <tr><td><code>--vs-scrollbar-bg</code></td><td><code>rgba(230,230,230,0.9) / rgba(30,30,30,0.9)</code></td><td>Track background color.</td></tr>
            <tr><td><code>--vs-scrollbar-thumb-bg</code></td><td><code>rgba(0,0,0,0.3) / rgba(255,255,255,0.3)</code></td><td>Thumb background color.</td></tr>
            <tr><td><code>--vs-scrollbar-thumb-hover-bg</code></td><td><code>rgba(0,0,0,0.6) / rgba(255,255,255,0.6)</code></td><td>Thumb background on hover/active.</td></tr>
            <tr><td><code>--vs-scrollbar-size</code></td><td><code>8px</code></td><td>Width (vertical) or height (horizontal) of the scrollbar.</td></tr>
            <tr><td><code>--vs-scrollbar-radius</code></td><td><code>4px</code></td><td>Border radius for track and thumb.</td></tr>
            <tr><td><code>--vs-scrollbar-cross-gap</code></td><td><code>var(--vs-scrollbar-size)</code></td><td>Size of gap to use where scrollbars meet.</td></tr>
            <tr><td><code>--vs-scrollbar-has-cross-gap</code></td><td><code>0</code></td><td>If gap should be shown where scrollbars meet.</td></tr>
          </tbody>
        </table>
      </div>

      <h3 id="methods" class="docs-prop-header">
        <a href="#methods" aria-label="Link to Exposed Members section">
          Exposed Members
        </a>
      </h3>
      <div class="prose prose-sm max-w-none mb-6 opacity-80">
        <p>
          The reactive state and methods available through the adapter component instance, headless API or engine.
          Vue exposes them through a template <code>ref</code> with instance type
          <code>VirtualScrollInstance&lt;T&gt;</code>; React, Solid, Svelte and Angular expose the engine or snapshot
          through their refs, hooks, signals and stores.
        </p>
      </div>

      <h4 id="properties" class="docs-prop-subheader docs-prop-subheader--properties">
        <a href="#properties" aria-label="Link to Properties section">
          Properties
        </a>
      </h4>
      <div class="docs-link-grid mb-8">
        <a href="#props" class="docs-link-card">
          <code class="docs-property-name">All Props</code>
          <p class="docs-link-description">All props are available on the instance/snapshot.</p>
        </a>
        <a :href="docsAnchorHref('scroll-details')" class="docs-link-card">
          <code class="docs-property-name">scrollDetails</code>
          <p class="docs-link-description">Full reactive state of the virtualizer.</p>
        </a>
        <a href="#keyboard-navigation" class="docs-link-card">
          <code class="docs-property-name">activeIndex</code>
          <p class="docs-link-description">Index of the item tracked by keyboard navigation, <code>-1</code> when none.</p>
        </a>
        <a :href="docsAnchorHref('column-range')" class="docs-link-card">
          <code class="docs-property-name">columnRange</code>
          <p class="docs-link-description">Visible column indices and paddings.</p>
        </a>
        <a :href="docsAnchorHref('is-hydrated')" class="docs-link-card">
          <code class="docs-property-name">isHydrated</code>
          <p class="docs-link-description">Mounted and ready for virtualization.</p>
        </a>
        <a :href="docsAnchorHref('is-rtl')" class="docs-link-card">
          <code class="docs-property-name">isRtl</code>
          <p class="docs-link-description">Right-to-Left mode active.</p>
        </a>
        <template v-if="isVue">
          <a href="#scrollbar-slot-props" class="docs-link-card">
            <code class="docs-property-name">scrollbarPropsVertical</code>
            <p class="docs-link-description">Reactive vertical scrollbar properties.</p>
          </a>
          <a href="#scrollbar-slot-props" class="docs-link-card">
            <code class="docs-property-name">scrollbarPropsHorizontal</code>
            <p class="docs-link-description">Reactive horizontal scrollbar properties.</p>
          </a>
        </template>
        <a :href="docsAnchorHref('scale-factors')" class="docs-link-card">
          <code class="docs-property-name">scaleX / scaleY</code>
          <p class="docs-link-description">Current coordinate scaling factors.</p>
        </a>
        <a :href="docsAnchorHref('component-offset')" class="docs-link-card">
          <code class="docs-property-name">componentOffset</code>
          <p class="docs-link-description">Absolute offset of the component within its container.</p>
        </a>
        <a :href="docsAnchorHref('rendered-dimensions')" class="docs-link-card">
          <code class="docs-property-name">renderedWidth / renderedHeight</code>
          <p class="docs-link-description">Physical dimensions in DOM (clamped).</p>
        </a>
        <div class="docs-link-card">
          <code class="docs-property-name">wrapperRole / cellRole</code>
          <p class="docs-link-description">The ARIA roles currently applied to the wrapper and its cells.</p>
        </div>
      </div>

      <h4 id="methods-2" class="docs-prop-subheader docs-prop-subheader--methods">
        <a href="#methods-2" aria-label="Link to Methods section">
          Methods
        </a>
      </h4>
      <div class="docs-link-grid mb-10">
        <a :href="docsAnchorHref('method-scrolltoindex')" class="docs-link-card">
          <code class="docs-method-name text-xs">scrollToIndex()</code>
          <p class="docs-link-description">Scroll to a specific row/column.</p>
        </a>
        <a :href="docsAnchorHref('method-scrolltooffset')" class="docs-link-card">
          <code class="docs-method-name text-xs">scrollToOffset()</code>
          <p class="docs-link-description">Scroll to precise pixel position.</p>
        </a>
        <a :href="docsAnchorHref('method-stopprogrammaticscroll')" class="docs-link-card">
          <code class="docs-method-name text-xs">stopProgrammaticScroll()</code>
          <p class="docs-link-description">Halt smooth scroll animations.</p>
        </a>
        <a :href="docsAnchorHref('method-setactiveindex')" class="docs-link-card">
          <code class="docs-method-name text-xs">setActiveIndex()</code>
          <p class="docs-link-description">Set (<code>null</code> clears) the active item without scrolling.</p>
        </a>
        <a :href="docsAnchorHref('method-handleitemactivate')" class="docs-link-card">
          <code class="docs-method-name text-xs">handleItemActivate()</code>
          <p class="docs-link-description">Mark an item active and emit <code>itemActivate</code>.</p>
        </a>
        <a :href="docsAnchorHref('method-getcolumnwidth')" class="docs-link-card">
          <code class="docs-method-name text-xs">getColumnWidth()</code>
          <p class="docs-link-description">Get calculated width of a column.</p>
        </a>
        <a :href="docsAnchorHref('method-getrowheight')" class="docs-link-card">
          <code class="docs-method-name text-xs">getRowHeight()</code>
          <p class="docs-link-description">Get calculated height of a row.</p>
        </a>
        <a :href="docsAnchorHref('method-getrowoffset')" class="docs-link-card">
          <code class="docs-method-name text-xs">getRowOffset()</code>
          <p class="docs-link-description">Get virtual offset of a row.</p>
        </a>
        <a :href="docsAnchorHref('method-getcolumnoffset')" class="docs-link-card">
          <code class="docs-method-name text-xs">getColumnOffset()</code>
          <p class="docs-link-description">Get virtual offset of a column.</p>
        </a>
        <a :href="docsAnchorHref('method-getitemoffset')" class="docs-link-card">
          <code class="docs-method-name text-xs">getItemOffset()</code>
          <p class="docs-link-description">Get virtual offset of an item.</p>
        </a>
        <a :href="docsAnchorHref('method-getitemsize')" class="docs-link-card">
          <code class="docs-method-name text-xs">getItemSize()</code>
          <p class="docs-link-description">Get item size along scroll axis.</p>
        </a>
        <a :href="docsAnchorHref('method-getrowindexat')" class="docs-link-card">
          <code class="docs-method-name text-xs">getRowIndexAt()</code>
          <p class="docs-link-description">Get row index at virtual offset.</p>
        </a>
        <a :href="docsAnchorHref('method-getcolindexat')" class="docs-link-card">
          <code class="docs-method-name text-xs">getColumnIndexAt()</code>
          <p class="docs-link-description">Get column index at virtual offset.</p>
        </a>
        <a :href="docsAnchorHref('method-getitemariaprops')" class="docs-link-card">
          <code class="docs-method-name text-xs">getItemAriaProps()</code>
          <p class="docs-link-description">Get ARIA attributes for an item.</p>
        </a>
        <a :href="docsAnchorHref('method-getcellariaprops')" class="docs-link-card">
          <code class="docs-method-name text-xs">getCellAriaProps()</code>
          <p class="docs-link-description">Get ARIA attributes for a cell.</p>
        </a>
        <a :href="docsAnchorHref('method-refresh')" class="docs-link-card">
          <code class="docs-method-name text-xs">refresh()</code>
          <p class="docs-link-description">Reset all dynamic measurements.</p>
        </a>
        <a :href="docsAnchorHref('method-updatedirection')" class="docs-link-card">
          <code class="docs-method-name text-xs">updateDirection()</code>
          <p class="docs-link-description">Trigger RTL/LTR detection.</p>
        </a>
        <a :href="docsAnchorHref('method-updatehostoffset')" class="docs-link-card">
          <code class="docs-method-name text-xs">updateHostOffset()</code>
          <p class="docs-link-description">Recalculate container position.</p>
        </a>
        <a :href="docsAnchorHref('method-remeasureitem')" class="docs-link-card">
          <code class="docs-method-name text-xs">remeasureItem()</code>
          <p class="docs-link-description">Re-read one rendered item.</p>
        </a>
        <a :href="docsAnchorHref('method-updateitemsize')" class="docs-link-card">
          <code class="docs-method-name text-xs">updateItemSize()</code>
          <p class="docs-link-description">Manually register measurement.</p>
        </a>
        <a :href="docsAnchorHref('method-updateitemsizes')" class="docs-link-card">
          <code class="docs-method-name text-xs">updateItemSizes()</code>
          <p class="docs-link-description">Batch register measurements.</p>
        </a>
      </div>
    </section>

    <div class="divider opacity-30" />

    <!-- 5.1 Table, masonry and scrollbar components -->
    <template v-if="!isCore">
      <section id="virtual-scroll-table">
        <h2 class="docs-section-header">
          <a href="#virtual-scroll-table" :aria-label="`Link to ${ componentHeading('table') } section`">
            {{ componentHeading('table') }}
          </a>
        </h2>
        <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-8">
          <p>
            For tabular data, use the dedicated <code>{{ componentNames.table }}</code> component: it renders real
            <code>&lt;table&gt;</code>/<code>&lt;tbody&gt;</code>/<code>&lt;tr&gt;</code> markup, keeps the virtual offsets
            with spacer rows in table flow (<code>flowTable</code>) or with absolutely positioned rows, measures dynamic
            row heights, and provides the item, header and footer renderers. A table
            wider than its container gets its own horizontal virtual scrollbar.
            See the <a href="/virtual-scroll/essential-flow-table" class="link link-primary font-bold">Flow Table example</a>
            and the <a href="/virtual-scroll/pattern-table" class="link link-primary font-bold">Table example</a>.
            Scroll snapping is supported in table mode: flow rows and absolute rows snap to the same row offsets
            as list mode.
          </p>
        </div>

        <h3 id="table-props" class="docs-prop-header text-primary">
          <a href="#table-props" aria-label="Link to Props section">
            Props
          </a>
        </h3>
        <div class="docs-table-container mb-8 text-base-content/80">
          <table class="docs-table">
            <thead>
              <tr>
                <th class="w-1/4">Prop</th>
                <th class="w-1/4">Type</th>
                <th class="w-1/6">Default</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code class="docs-prop-name">flowTable</code></td>
                <td><code>boolean</code></td>
                <td><code>false</code></td>
                <td>Render rows in real table flow between spacer rows instead of absolutely positioning them. Vertical lists only; row heights may be uniform (<code>itemSize</code>) or dynamic (measured). Unsupported configurations fall back to absolute rows.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">autoSizeColumns</code></td>
                <td><code>boolean</code></td>
                <td><code>false</code></td>
                <td>Pin column widths from the first rendered window via a <code>colgroup</code> with <code>table-layout: fixed</code>, so later windows never reflow the columns. Requires <code>flowTable</code> and equal direct-cell counts across rows.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">columnWidths</code></td>
                <td><code>number[]</code></td>
                <td>-</td>
                <td>Explicit column widths (px) pinned via the <code>colgroup</code>; takes precedence over <code>autoSizeColumns</code>.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">stickyHeader</code> / <code class="docs-prop-name">stickyFooter</code></td>
                <td><code>boolean</code></td>
                <td><code>false</code></td>
                <td>Measure and reserve the header/footer renderers; the row groups stick to the viewport edges.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">virtualScrollbar</code></td>
                <td><code>boolean</code></td>
                <td><code>false</code></td>
                <td>Force virtual scrollbars; vertical and, when the table overflows horizontally, horizontal bars are rendered.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3 id="table-shared" class="docs-prop-header text-primary">
          <a href="#table-shared" aria-label="Link to Shared API section">
            Shared API with VirtualScroll
          </a>
        </h3>
        <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-8">
          <p>
            <code>{{ componentNames.table }}</code> is the same component with table markup - everything on
            <code>VirtualScroll</code> still applies unless noted here:
          </p>
          <ul class="list-disc ps-5 space-y-2">
            <li>
              <strong>Rendering surfaces</strong>: the same item, header, footer and loading surfaces as the
              list component, plus the table's custom scrollbar surface where the adapter provides it. The item
              renderer receives the same renderer props (item, index, sticky flags, offsets, column range helpers).
              In table mode the item content is rendered inside the row elements provided by the component, so items
              render in <code>&lt;td&gt;</code> cells and header/footer in <code>&lt;th&gt;</code>/<code>&lt;td&gt;</code>
              cells. See <a href="#slots" class="link link-primary font-bold">Rendering Surfaces</a>.
            </li>
            <li>
              <strong>Events</strong>: identical <code>{{ docs.events.names.scroll }}</code>,
              <code>{{ docs.events.names.visibleRangeChange }}</code>, <code>{{ docs.events.names.load }}</code>
              and <code>{{ docs.events.names.itemActivate }}</code> notifications (a table tracks an active row only with
              <code>keyboardActivation: 'item'</code>). See <a href="#events" class="link link-primary font-bold">Events</a>.
            </li>
            <li>
              <strong>Exposed API</strong>: the same methods and state as the list component and headless API -
              <code><a :href="docsAnchorHref('method-scrolltoindex')" class="link link-primary">scrollToIndex</a></code>,
              <a :href="docsAnchorHref('method-scrolltooffset')" class="link font-bold text-secondary">scrollToOffset</a>, <code><a :href="docsAnchorHref('method-refresh')" class="link link-primary">refresh</a></code>, <code><a :href="docsAnchorHref('method-updateitemsizes')" class="link link-primary">updateItemSizes</a></code>,
              <code><a :href="docsAnchorHref('method-stopprogrammaticscroll')" class="link link-primary">stopProgrammaticScroll</a></code>, <code>scrollDetails</code>, <code>isHydrated</code>,
              <code><a :href="docsAnchorHref('method-getitemoffset')" class="link link-primary">getItemOffset</a></code>/<code><a :href="docsAnchorHref('method-getitemsize')" class="link link-primary">getItemSize</a></code> and the rest - plus table constants
              (<code>isTable: true</code>, <code>itemTag: 'tr'</code>, <code>containerTag: 'table'</code>,
              <code>wrapperTag: 'tbody'</code>) and the table-only props it exposes
              (<code>flowTable</code>, <code>autoSizeColumns</code>, <code>columnWidths</code>) - not the tag props.
              The Vue instance type is <code>VirtualScrollTableInstance&lt;T&gt;</code>. See
              <a href="#methods" class="link link-primary font-bold">Methods</a>.
            </li>
            <li>
              <strong>Props</strong>: the shared base surface applies unchanged - <code>items</code>,
              <code>itemSize</code> (uniform or dynamic), <code>bufferBefore</code>/<code>bufferAfter</code>,
              <code>initialScrollIndex</code>/<code>initialScrollAlign</code>, <code>restoreScrollOnPrepend</code>,
              <code>infiniteScroll</code>-related props (<code>loadDistance</code>, <code>loading</code>),
              <code>ssrRange</code>, <code>debug</code>, <code>role</code>/ARIA props and <code>rtl</code>.
              Tag customization (<code>containerTag</code>/<code>wrapperTag</code>/<code>itemTag</code>) lives on
              <code>VirtualScroll</code> for semantic lists (e.g. <code>ul/ol &gt; li</code>) where the adapter supports
              it. On <code>{{ componentNames.table }}</code> the container, wrapper and row elements are fixed to their
              semantic table tags - use this component for tabular data. Grid/gap/sticky-index/scroll-padding props are
              not part of the table flow surface (they fall back to absolute rows), and <code>direction</code> is
              vertical. See <a href="#props" class="link link-primary font-bold">Props</a>.
            </li>
            <li>
              <strong>Behavior &amp; theming</strong>: the same engine wiring - keyboard navigation, coordinate
              scaling, custom scrollbar support, sticky measurements, prepend restoration - and the same CSS
              classes and <a href="#css-variables" class="link link-primary font-bold">CSS variables</a>. The snap
              caveat above applies.
            </li>
          </ul>
        </div>
      </section>

      <section id="virtual-scroll-masonry">
        <h2 class="docs-section-header">
          <a href="#virtual-scroll-masonry" :aria-label="`Link to ${ componentHeading('masonry') } section`">
            {{ componentHeading('masonry') }}
          </a>
        </h2>
        <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-8">
          <p>
            <code>{{ componentNames.masonry }}</code> lays out a masonry grid inside a <strong>single</strong> native scroll
            container: columns are sized from the container width, each card goes to the shortest column, and only the
            cards around the scroll position are mounted. A <code><a :href="docsAnchorHref('method-scrolltoindex')" class="link link-primary">scrollToIndex</a></code> target is computed without
            mounting the cards in between.
          </p>
          <p>
            Heights come from the deterministic <code>itemHeight</code> function by default, so the layout is exact without
            measuring anything: jumps land on the real position and the total height is known as soon as the layout
            reaches the end of the list. With <code>measuredHeights</code>, mounted cards are measured instead and their
            real boxes drive the layout. When the container reflows (resize, different column geometry, a new dataset)
            the topmost visible card keeps its place on screen instead of the view jumping.
            See the <a href="/virtual-scroll/essential-masonry" class="link link-primary font-bold">Masonry example</a>.
          </p>
        </div>

        <h3 id="masonry-props" class="docs-prop-header text-primary">
          <a href="#masonry-props" aria-label="Link to Props section">
            Props
          </a>
        </h3>
        <div class="docs-table-container mb-8 text-base-content/80">
          <table class="docs-table">
            <thead>
              <tr>
                <th class="w-1/4">Prop</th>
                <th class="w-1/4">Type</th>
                <th class="w-1/6">Default</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code class="docs-prop-name">items</code></td>
                <td><code>T[]</code></td>
                <td>Required</td>
                <td>Array of data items to virtualize. May be sparse (<code>new Array(n)</code>): holes render and the item renderer's <code>item</code> is <code>undefined</code> for them; only the rendered window is accessed.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">itemHeight</code></td>
                <td><code>fn(item, index, columnWidth)</code></td>
                <td>Required</td>
                <td>Height function in px; must be deterministic - the same <code>(index, columnWidth)</code> must always return the same height. Non-finite results fall back to <code>40</code>; finite non-positive results clamp to <code>1</code>.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">targetColumnWidth</code></td>
                <td><code>number</code></td>
                <td><code>{{ defaultValues.masonryTargetColumnWidth }}</code></td>
                <td>Desired column width in px. The column count is derived from the container width so columns land as close as possible to this target; the actual width is fractional so the gutters divide the width exactly.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">minColumns</code> / <code class="docs-prop-name">maxColumns</code></td>
                <td><code>number</code></td>
                <td><code>{{ defaultValues.masonryMinColumns }}</code> / <code>{{ defaultValues.masonryMaxColumns }}</code></td>
                <td>Column count bounds for the responsive reflow.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">measuredHeights</code></td>
                <td><code>boolean</code></td>
                <td><code>false</code></td>
                <td>Measure mounted cards from the DOM and drive the layout from their actual boxes instead of the declared <code>itemHeight</code>. Off: layout uses <code>itemHeight</code> only. On: cards size to their content (the declared height becomes the pre-measure minimum) and each accepted measurement re-lays out with the topmost visible card re-anchored.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">ssrWidth</code> / <code class="docs-prop-name">ssrCount</code></td>
                <td><code>number</code></td>
                <td>-</td>
                <td>Server rendering: lay the grid out from <code>ssrWidth</code> and mount the first <code>ssrCount</code> cards until the container is measured. Pass both; after mount the measured width takes over.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">gap</code></td>
                <td><code>number</code></td>
                <td><code>{{ defaultValues.masonryGap }}</code></td>
                <td>Spacing between cards in px, applied both between columns and between rows of the layout.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">segmentSize</code></td>
                <td><code>number</code></td>
                <td><code>{{ defaultValues.masonrySegmentSize }}</code></td>
                <td>Number of items grouped per layout checkpoint. Larger values keep less layout state in memory; smaller values recompute less work when sizes change.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">virtualScrollbar</code></td>
                <td><code>boolean</code></td>
                <td><code>true</code></td>
                <td>Render the overlay virtual scrollbar (the native one is hidden while enabled). Hidden automatically when the content fits the viewport.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">role</code> / <code class="docs-prop-name">itemRole</code></td>
                <td><code>string</code></td>
                <td><code>'list'</code> / <code>'listitem'</code></td>
                <td>ARIA roles for the cards wrapper and each card (grid/tree/listbox/menu wrappers map to their child roles). Set <code>itemRole: 'none'</code> to disable role assignment.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">ariaLabel</code> / <code class="docs-prop-name">ariaLabelledby</code></td>
                <td><code>string</code></td>
                <td>-</td>
                <td>Accessible label for the scroll container (the container role becomes <code>region</code> when labelled).</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">debug</code></td>
                <td><code>boolean</code></td>
                <td><code>false</code></td>
                <td>Outline rendered card bounds and overlay a geometry badge (<code>#index (x, y)</code>) per card.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3 id="masonry-slot" class="docs-prop-header text-primary">
          <a href="#masonry-slot" aria-label="Link to Item Renderer section">
            Item Renderer Props
          </a>
        </h3>
        <div class="docs-table-container mb-8 text-base-content/80">
          <table class="docs-table">
            <thead>
              <tr>
                <th class="w-1/4">Prop</th>
                <th class="w-1/4">Type</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code class="docs-prop-name">item</code> / <code class="docs-prop-name">index</code></td>
                <td><code>T | undefined</code> / <code>number</code></td>
                <td>The original data item and its 0-based dataset index (<code>undefined</code> for sparse holes).</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">column</code></td>
                <td><code>number</code></td>
                <td>The 0-based column the card was placed into.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">x</code> / <code class="docs-prop-name">y</code></td>
                <td><code>number</code></td>
                <td>Card offset in px relative to the cards wrapper (the component positions the card itself via <code>translate</code>).</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">width</code> / <code class="docs-prop-name">height</code></td>
                <td><code>number</code></td>
                <td>Card size in px - the resolved column width and the layout-resolved height (height passed to the layout; measured height with <code>measuredHeights</code>). In deterministic mode render content at exactly the declared <code>itemHeight</code>; with <code>measuredHeights</code> cards size to their content.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3 id="masonry-exposed" class="docs-prop-header text-primary">
          <a href="#masonry-exposed" aria-label="Link to Exposed Members section">
            Exposed Members &amp; Events
          </a>
        </h3>
        <div class="prose prose-sm max-w-none mb-4 opacity-80">
          <p>
            Available through the component instance, ref or headless API. The Vue instance type is
            <code>VirtualScrollMasonryInstance&lt;T&gt;</code>.
          </p>
        </div>
        <div class="docs-table-container mb-8 text-base-content/80">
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
                <td><code class="docs-prop-name">scroll</code> (event/callback)</td>
                <td><code>MasonryScrollDetails&lt;T&gt;</code></td>
                <td>Fired on scroll and every layout change: rendered <code>items</code> (card geometry), <code>currentIndex</code>/<code>currentEndIndex</code>, <code>range</code>, <code>scrollOffset</code>/<code>displayScrollOffset</code> (y), <code>viewportSize</code>, <code>totalSize</code>, <code>columnRange</code> and scrolling flags.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">scrollDetails</code></td>
                <td><code>MasonryScrollDetails&lt;T&gt;</code></td>
                <td>Current scroll state (same shape as the <code>scroll</code> payload).</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">columns</code> / <code class="docs-prop-name">columnWidth</code></td>
                <td><code>number</code></td>
                <td>Live resolved column count and column width in px (0 until the container is measured) - e.g. for <code>srcset</code> candidates or text budgets.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">totalHeight</code> / <code class="docs-prop-name">totalHeightExact</code></td>
                <td><code>number</code> / <code>boolean</code></td>
                <td>Content height in px - exact once every item has been laid out; before that it is estimated from known items and updated as scrolling progresses. End-anchored scrolls re-clamp as estimates settle.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">scrollToIndex</code></td>
                <td><code>fn(index?, options?)</code></td>
                <td>Scroll to a card with <code>align</code> (<code>'start' | 'center' | 'end' | 'auto'</code>), <code>behavior</code> and <code>dryRun</code>; far jumps land on the exact canonical position.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">scrollToOffset</code></td>
                <td><code>fn(offset?, options?)</code></td>
                <td>Scroll to a pixel offset (use ±Infinity for the end/start; end intents follow the content as totals settle).</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">refresh</code></td>
                <td><code>fn()</code></td>
                <td>Recompute the layout from the current anchor - call after in-place item edits or <code>itemHeight</code> changes.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90">
          <h4 class="docs-prop-subheader">Sizing contract &amp; limitations</h4>
          <ul class="list-disc ps-5 space-y-2">
            <li>In deterministic mode cards render at exactly the declared <code>itemHeight</code> - reserve media space (<code>aspect-ratio</code>, fixed model heights) and never rely on DOM measurement. With <code>measuredHeights</code>, cards size to their content and only mounted cards are measured (unmounted regions keep the declared estimate).</li>
            <li>Vertical axis only: no RTL, horizontal, or <code>both</code> mode and no coordinate scaling, so datasets stay below the browser's ~10M px scroll limit.</li>
            <li>Not available for SSR pre-rendering: content mounts after the container is measured. Extensions/snap/sticky/loading of the list engine do not apply.</li>
          </ul>
        </div>
      </section>

      <section id="virtual-scrollbar">
        <h2 class="docs-section-header">
          <a href="#virtual-scrollbar" :aria-label="`Link to ${ componentHeading('scrollbar') } section`">
            {{ componentHeading('scrollbar') }}
          </a>
        </h2>
        <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90">
          <p>
            An overlay scrollbar with one implementation across browsers, usable on its own or inside
            <code>VirtualScroll</code>. See the
            <a :href="scrollbarExampleHref" class="link link-primary font-bold">Independent Scrollbars example</a>
            for it working without any virtualization.
          </p>
        </div>

        <CodeBlock
          v-if="scrollbarExample"
          class="docs-code-block mb-8"
          :lang="scrollbarExample.lang"
          line-numbers
          :code="scrollbarExample.code"
          plain
        />

        <h3 id="scrollbar-props" class="docs-prop-header text-primary">
          <a href="#scrollbar-props" aria-label="Link to Props section">
            Props
          </a>
        </h3>
        <div class="docs-table-container mb-8 text-base-content/80">
          <table class="docs-table">
            <thead>
              <tr>
                <th class="w-1/4">Prop</th>
                <th class="w-1/4">Type</th>
                <th class="w-1/6">Default</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code class="docs-prop-name">axis</code></td>
                <td><code>'vertical' | 'horizontal'</code></td>
                <td><code>'vertical'</code></td>
                <td>The axis of the scrollbar. Defaults to <code>'vertical'</code>.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">totalSize</code></td>
                <td><code>number</code></td>
                <td>-</td>
                <td>Total size of the scrollable content in pixels. Required.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">viewportSize</code></td>
                <td><code>number</code></td>
                <td>-</td>
                <td>Size of the visible viewport in pixels. Required.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">position</code></td>
                <td><code>number</code></td>
                <td>-</td>
                <td>Current scroll position in pixels. Required.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">scrollToOffset</code></td>
                <td><code>(offset: number) => void</code></td>
                <td>-</td>
                <td>Optional callback invoked with the new offset when the user drags the thumb or clicks the track. Vue also emits <code>scroll-to-offset</code> for the same interaction.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">containerId</code></td>
                <td><code>string</code></td>
                <td><code>undefined</code></td>
                <td>ID of the container element for accessibility.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">isRtl</code></td>
                <td><code>boolean</code></td>
                <td><code>false</code></td>
                <td>Whether the scrollbar is in Right-to-Left (RTL) mode.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">ariaLabel</code></td>
                <td><code>string</code></td>
                <td>-</td>
                <td>Accessible label for the scrollbar.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3 id="scrollbar-events" class="docs-prop-header text-secondary">
          <a href="#scrollbar-events" aria-label="Link to Events section">
            Events
          </a>
        </h3>
        <div class="docs-table-container mb-10 text-base-content/80">
          <table class="docs-table">
            <thead>
              <tr>
                <th>Callback / Event</th>
                <th>Payload</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>{{ scrollbarExample?.callback ?? 'scrollToOffset' }}</code></td>
                <td><code>number</code></td>
                <td>Fired when the user interacts with the scrollbar to change position.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>

    <div class="divider opacity-30" />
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
