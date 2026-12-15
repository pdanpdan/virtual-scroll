<script setup lang="ts">
import DocsPageHeader from '#/components/DocsPageHeader.vue';
import { useDocsContext } from '#/lib/docs-context';

const { docsAnchorHref } = useDocsContext();
</script>

<template>
  <DocsPageHeader
    title="Sizing & Performance"
    description="Sizing modes, performance advice and authoring rules for virtualized content."
  >
    <!-- 2. Performance -->
    <section id="performance">
      <h2 class="docs-section-header">
        <a href="#performance" aria-label="Link to Performance section">
          Performance
        </a>
      </h2>
      <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-8">
        <p>
          Virtualization keeps the DOM small by rendering only the items in the viewport (plus a configurable
          buffer), so the work per scroll does not grow with the dataset. Scroll handling differs per sizing mode;
          the choices below have the largest effect.
        </p>
      </div>

      <div class="docs-alert mb-8">
        <h4 class="font-bold mb-2">Scroll performance &amp; scrollbar dragging</h4>
        <p class="opacity-90">
          Browsers throttle native scrollbar dragging: while the thumb is dragged, the scroll position advances in coarse per-frame steps. As a result, the content (and the virtualized items that follow it) can lag noticeably behind the thumb on large drags, even when the target area was already rendered.
          Wheel, touch, and keyboard scrolling are not affected.
        </p>
        <p class="opacity-90 mt-2">
          For scrollbar dragging that follows the pointer, use the built-in virtual scrollbars:
        </p>
        <ol class="list-decimal ps-5 space-y-1 opacity-90 mt-2">
          <li>
            Enable them with the <code>virtualScrollbar</code> prop on <code>VirtualScroll</code> (they are also enabled automatically for lists beyond the browser size limit).
          </li>
          <li>
            Match your design using the <a :href="docsAnchorHref('css-variables')" class="link link-primary font-semibold">--vs-scrollbar-* CSS variables</a>, or take full control of the scrollbar UI with the adapter's scrollbar renderer or the standalone scrollbar component.
          </li>
        </ol>
        <p class="opacity-90">
          The native scrollbar is hidden automatically (<code>.virtual-scroll--hide-scrollbar</code>) whenever virtual scrollbars are active.
        </p>
        <p class="opacity-90 mt-2">
          Virtual scrollbars are not available when the scroll container is the window or the body - use an element container.
        </p>
      </div>

      <h3 id="other-performance-advice" class="docs-section-header text-xl mt-4 mb-4">
        <a href="#other-performance-advice" aria-label="Link to Other Performance Advice section">
          Other Performance Advice
        </a>
      </h3>
      <ul class="list-disc ps-5 space-y-2 text-base-content/90 mb-10">
        <li>
          <strong>Prefer fixed sizes.</strong> A numeric <code>itemSize</code> / <code>columnWidth</code> gives the fastest range calculations; arrays and functions use indexed size lookups; dynamic (measured) sizes are the most expensive and re-measure as content changes. See the <a href="#sizing-guide" class="link">Sizing Guide</a> below.
        </li>
        <li>
          <strong>Skip per-row data for uniform lists.</strong> A numeric <code>itemSize</code> / <code>columnWidth</code> allocates no per-row storage and positions rows arithmetically, so index-only lists (sparse <code>items</code>, e.g. <code>new Array(10_000_000)</code>) keep memory flat as the list grows - render row content from the renderer's <code>index</code> instead of <code>item</code>.
        </li>
        <li>
          <strong>Keep buffers modest.</strong> <code>bufferBefore</code> / <code>bufferAfter</code> (default 5) trade rendering cost for scrolling smoothness - a larger buffer means more DOM nodes and more work per frame.
        </li>
        <li>
          <strong>Keep item content cheap.</strong> The item renderer runs on scroll; avoid heavy markup, images, or effects inside items.
        </li>
        <li>
          <strong>Use an element container</strong> for scrollable UIs instead of the window or body: it isolates scrolling, enables virtual scrollbars, and avoids full-page layout work.
        </li>
        <li>
          <strong>Use <code>ssrRange</code></strong> to pre-render the initial viewport and skip the first measure/scroll pass on slow devices.
        </li>
        <li>
          <strong>Massive lists need no configuration.</strong> Past the browser's ~10,000,000&nbsp;px limit the engine switches to coordinate scaling (virtual units mapped onto the display units the browser accepts) - except with window/body containers, where coordinate scaling and virtual scrollbars are unavailable.
        </li>
      </ul>

      <div class="divider opacity-30" />

      <!-- 2.0 Authoring content -->
      <section id="authoring-content">
        <h2 class="docs-section-header">
          <a href="#authoring-content" aria-label="Link to Authoring content for virtualized lists section">
            Authoring Content for Virtualized Lists
          </a>
        </h2>
        <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-12">
          <p>
            Virtualization reuses a small window of DOM nodes: rows mount as they enter the viewport and unmount
            when they leave. Most authoring is the same as for a normal list. Content that depends on staying
            mounted, loads late or changes height after mount needs more care.
          </p>
          <ul class="list-disc ps-5 space-y-2">
            <li>
              <strong>Keep row state in the model, not the DOM.</strong> Selection, expanded rows, likes, cart
              state or carousel positions belong in your data (keyed by item id) or a store. Rows are recycled by
              index, so state stored in the element is lost when the row scrolls away and can appear on another
              item.
            </li>
            <li>
              <strong>Make row rendering idempotent.</strong> The item renderer runs whenever the item
              enters the window (and again on scroll). Rendering the same item twice must produce the same result -
              no one-time setup, no listeners bound per mount that are never removed, no DOM the component does not own.
            </li>
            <li>
              <strong>Prefer delegated or component-scoped events.</strong> Interactions on rows should bubble to the
              container or live in the item component's own handlers. State updates flow back into the model and the
              visible rows re-render from it - never mutate row content from outside.
            </li>
            <li>
              <strong>Reserve space for media.</strong> Give images/videos an explicit <code>width</code>/<code>height</code>
              or <code>aspect-ratio</code>. Media that loads with unknown dimensions resizes the row after mount, which
              the engine measures and corrects - but repeated late growth causes visible jumps and extra work.
            </li>
            <li>
              <strong>Do not combine native <code>loading="lazy"</code> with virtualization.</strong> The visible window is
              already the only mounted content; native lazy-loading adds browser heuristics on top of a scroll container
              whose content keeps changing. This can starve or delay the images on screen. Load visible images eagerly,
              or via your own bounded, low-priority prefetch window ahead of the viewport.
            </li>
            <li>
              <strong>Prefetch offscreen content in bounded, deprioritised windows.</strong> If rows show remote data
              (images, fetched text), prefetch only a small range past the viewport and give it lower priority than what
              is visible, so on-screen content is never starved.
            </li>
            <li>
              <strong>Avoid content that mounts asynchronously and changes row height late.</strong> Dynamic heights are
              supported (rows are measured and the layout corrects itself), but content whose size is
              stable or reserved up front scrolls smoother - especially in lists that also use snapping or sticky items.
            </li>
          </ul>
          <p>
            The chat, gallery, blog and data-browser examples apply these rules.
          </p>
        </div>
      </section>

      <div class="divider opacity-30" />

      <!-- 2.1 Sizing Guide -->
      <section id="sizing-guide">
        <h2 class="docs-section-header">
          <a href="#sizing-guide" aria-label="Link to Sizing Guide section">
            Sizing Guide
          </a>
        </h2>
        <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-12">
          <p>
            Sizes can be a single number, a repeating pattern, a value computed per item, or measured from the
            DOM. Choose the first form that fits your data; the later forms do more work per scroll.
          </p>
          <div class="docs-table-container mt-4">
            <table class="docs-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th><code>itemSize</code> / <code>columnWidth</code></th>
                  <th>Perf</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Fixed</strong></td>
                  <td><code>number</code></td>
                  <td><span class="badge badge-success badge-soft badge-sm">Best</span></td>
                  <td>Uniform size for all items. Fastest range calculations.</td>
                </tr>
                <tr>
                  <td><strong>Array (Circular Pattern)</strong></td>
                  <td><code>number[]</code></td>
                  <td><span class="badge badge-info badge-soft badge-sm">Great</span></td>
                  <td>Repeating size patterns from array (e.g. <code>[50, 100]</code>). Fast indexed lookups.</td>
                </tr>
                <tr>
                  <td><strong>Function</strong></td>
                  <td><code>(item, idx) => number</code></td>
                  <td><span class="badge badge-warning badge-soft badge-sm">Good</span></td>
                  <td>Known but variable sizes. No automatic measurement overhead unless the measured size differs.</td>
                </tr>
                <tr>
                  <td><strong>Dynamic</strong></td>
                  <td><code>0</code>, <code>null</code>, <code>undefined</code></td>
                  <td><span class="badge badge-soft badge-sm">Fair</span></td>
                  <td>Sizes measured from the DOM after rendering.</td>
                </tr>
              </tbody>
            </table>
          </div>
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
