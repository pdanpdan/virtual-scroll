<script setup lang="ts">
import { DEFAULT_BUFFER, DEFAULT_COLUMN_WIDTH, DEFAULT_ITEM_SIZE, DEFAULT_MASONRY_GAP, DEFAULT_MASONRY_MAX_COLUMNS, DEFAULT_MASONRY_MIN_COLUMNS, DEFAULT_MASONRY_SEGMENT_SIZE, DEFAULT_MASONRY_TARGET_COLUMN_WIDTH } from '@pdanpdan/virtual-scroll-vue';
import { onMounted, onUnmounted } from 'vue';

import AppLogo from '#/components/AppLogo.vue';
import CodeBlock from '#/components/CodeBlock.vue';
import FrameworkTabs from '#/components/FrameworkTabs.vue';
import OnThisPage from '#/components/OnThisPage.vue';

const headingLinkSelector = 'h2.docs-section-header > a, h3.docs-section-header > a, h3.docs-prop-header > a, h4.docs-prop-subheader > a';
let copyToastTimer: ReturnType<typeof setTimeout> | undefined;

function fallbackCopy(text: string) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  textarea.remove();
}

function showCopyToast() {
  let toast = document.getElementById('docs-copy-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'docs-copy-toast';
    toast.className = 'toast toast-top toast-center';
    toast.innerHTML = '<div class="alert alert-success shadow-lg"><span class="text-sm font-semibold">Link copied to clipboard</span></div>';
    document.body.appendChild(toast);
  }
  clearTimeout(copyToastTimer);
  copyToastTimer = setTimeout(() => {
    toast.remove();
  }, 1500);
}

function handleHeadingLinkClick(event: MouseEvent) {
  const link = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>(headingLinkSelector);
  if (!link) {
    return;
  }
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(link.href).catch(() => fallbackCopy(link.href));
  } else {
    fallbackCopy(link.href);
  }
  showCopyToast();
}

onMounted(() => {
  document.addEventListener('click', handleHeadingLinkClick);
});

onUnmounted(() => {
  document.removeEventListener('click', handleHeadingLinkClick);
  clearTimeout(copyToastTimer);
});
</script>

<template>
  <div class="app-header-card">
    <div class="app-header-body">
      <AppLogo class="shrink-0 size-24 hidden @4xl:block drop-shadow-lg" />
      <div>
        <h1 class="text-primary">Documentation</h1>
        <p class="text-base @4xl:text-xl opacity-60 font-medium mt-1">
          The shared engine and the Vue, React, Solid, Svelte and Angular adapters.
        </p>
      </div>
    </div>
  </div>

  <div class="space-y-8">
    <OnThisPage variant="popup" />

    <!-- 1. Introduction -->
    <section id="introduction">
      <h2 class="docs-section-header">
        <a href="#introduction" aria-label="Link to Introduction section">
          Introduction
        </a>
      </h2>
      <div class="prose prose-sm @4xl:prose-lg max-w-none">
        <p>
          The engine renders only the rows near the viewport. It scrolls vertically, horizontally or on both axes
          (grids); item sizes can be fixed, computed or measured; and it supports RTL layouts, the browser window as
          the scroll container, and lists larger than the browser's own size limit. Each framework adapter maps the
          same engine state and render model to its own component, hook, store or signals.
        </p>
      </div>
    </section>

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
            Match your design using the <a href="#css-variables" class="link link-primary font-semibold">--vs-scrollbar-* CSS variables</a>, or take full control of the scrollbar UI with the <code>scrollbar</code> scoped slot.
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
          <strong>Prefer fixed sizes.</strong> A numeric <code>itemSize</code> / <code>columnWidth</code> gives O(1) range math; arrays and functions use O(log n) Fenwick-tree lookups; dynamic (measured) sizes are the most expensive and re-measure with <code>ResizeObserver</code>. See the <a href="#sizing-guide" class="link">Sizing Guide</a> below.
        </li>
        <li>
          <strong>Skip per-row data for uniform lists.</strong> A numeric <code>itemSize</code> / <code>columnWidth</code> allocates no per-row storage and positions rows arithmetically, so index-only lists (sparse <code>items</code>, e.g. <code>new Array(10_000_000)</code>) keep memory flat as the list grows - render row content from the slot's <code>index</code> instead of <code>item</code>.
        </li>
        <li>
          <strong>Keep buffers modest.</strong> <code>bufferBefore</code> / <code>bufferAfter</code> (default 5) trade rendering cost for scrolling smoothness - a larger buffer means more DOM nodes and more work per frame.
        </li>
        <li>
          <strong>Keep item content cheap.</strong> The item slot is re-rendered on scroll; avoid heavy markup, images, or effects inside items.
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
              <strong>Make row rendering idempotent.</strong> The <code>item</code> slot re-renders whenever the item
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
              supported (<code>ResizeObserver</code> measures and the layout corrects itself), but content whose size is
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
                  <td><span class="badge badge-success badge-soft badge-xs">Best</span></td>
                  <td>Uniform size for all items. Calculations are <em>O(1)</em>.</td>
                </tr>
                <tr>
                  <td><strong>Array (Circular Pattern)</strong></td>
                  <td><code>number[]</code></td>
                  <td><span class="badge badge-info badge-soft badge-xs">Great</span></td>
                  <td>Repeating size patterns from array (e.g. <code>[50, 100]</code>). <em>O(log n)</em>.</td>
                </tr>
                <tr>
                  <td><strong>Function</strong></td>
                  <td><code>(item, idx) => number</code></td>
                  <td><span class="badge badge-warning badge-soft badge-xs">Good</span></td>
                  <td>Known but variable sizes. No <code>ResizeObserver</code> overhead unless measured size differs.</td>
                </tr>
                <tr>
                  <td><strong>Dynamic</strong></td>
                  <td><code>0</code>, <code>null</code>, <code>undefined</code></td>
                  <td><span class="badge badge-soft badge-xs">Fair</span></td>
                  <td>Sizes measured via <strong>ResizeObserver</strong> after rendering.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </section>

    <!-- 1.1 Key Features -->
    <section id="features">
      <h2 class="docs-section-header">
        <a href="#features" aria-label="Link to Key Features section">
          Key Features
        </a>
      </h2>
      <div class="docs-feature-grid">
        <div class="docs-feature-card">
          <div class="docs-feature-card-body">
            <div class="docs-feature-card-icon">✓</div>
            <div>
              <h4 class="docs-feature-card-title">Bidirectional Scrolling</h4>
              <p class="docs-feature-card-description">Virtualize rows and columns together, for grids that scroll both ways.</p>
            </div>
          </div>
        </div>
        <div class="docs-feature-card">
          <div class="docs-feature-card-body">
            <div class="docs-feature-card-icon">✓</div>
            <div>
              <h4 class="docs-feature-card-title">Dynamic Item Sizes</h4>
              <p class="docs-feature-card-description">Rows measure themselves with ResizeObserver when their content changes.</p>
            </div>
          </div>
        </div>
        <div class="docs-feature-card">
          <div class="docs-feature-card-body">
            <div class="docs-feature-card-icon">✓</div>
            <div>
              <h4 class="docs-feature-card-title">RTL Support</h4>
              <p class="docs-feature-card-description">Detects RTL from the container and keeps horizontal positions correct.</p>
            </div>
          </div>
        </div>
        <div class="docs-feature-card">
          <div class="docs-feature-card-body">
            <div class="docs-feature-card-icon">✓</div>
            <div>
              <h4 class="docs-feature-card-title">Native Window Scroll</h4>
              <p class="docs-feature-card-description">Use the browser window/body as the scroll container.</p>
            </div>
          </div>
        </div>
        <div class="docs-feature-card">
          <div class="docs-feature-card-body">
            <div class="docs-feature-card-icon">✓</div>
            <div>
              <h4 class="docs-feature-card-title">Sticky Headers/Footers</h4>
              <p class="docs-feature-card-description">Headers and footers that stick and push each other, for grouped and sectioned lists.</p>
            </div>
          </div>
        </div>
        <div class="docs-feature-card">
          <div class="docs-feature-card-body">
            <div class="docs-feature-card-icon">✓</div>
            <div>
              <h4 class="docs-feature-card-title">Scroll Restoration</h4>
              <p class="docs-feature-card-description">Keeps the view in place when items are prepended - chat and live logs.</p>
            </div>
          </div>
        </div>
        <div class="docs-feature-card">
          <div class="docs-feature-card-body">
            <div class="docs-feature-card-icon">✓</div>
            <div>
              <h4 class="docs-feature-card-title">SSR & Hydration</h4>
              <p class="docs-feature-card-description">Pre-renders a range on the server and hydrates it in place.</p>
            </div>
          </div>
        </div>
        <div class="docs-feature-card">
          <div class="docs-feature-card-body">
            <div class="docs-feature-card-icon">✓</div>
            <div>
              <h4 class="docs-feature-card-title">Massive List Support</h4>
              <p class="docs-feature-card-description">Goes past the browser's ~10M px size limit, except with window/body containers.</p>
            </div>
          </div>
        </div>
        <div class="docs-feature-card">
          <div class="docs-feature-card-body">
            <div class="docs-feature-card-icon">✓</div>
            <div>
              <h4 class="docs-feature-card-title">Virtual Scrollbars</h4>
              <p class="docs-feature-card-description">Overlay scrollbars that follow the pointer on lists of any size; restyle them with CSS variables or replace them with your own markup.</p>
            </div>
          </div>
        </div>
        <div class="docs-feature-card">
          <div class="docs-feature-card-body">
            <div class="docs-feature-card-icon">✓</div>
            <div>
              <h4 class="docs-feature-card-title">Scroll Snapping</h4>
              <p class="docs-feature-card-description">Aligns to the start, center or end of an item when scrolling stops.</p>
            </div>
          </div>
        </div>
        <div class="docs-feature-card">
          <div class="docs-feature-card-body">
            <div class="docs-feature-card-icon">✓</div>
            <div>
              <h4 class="docs-feature-card-title">Circular Sizing Patterns</h4>
              <p class="docs-feature-card-description">Pass arrays to define repeating size patterns for items or columns.</p>
            </div>
          </div>
        </div>
        <div class="docs-feature-card">
          <div class="docs-feature-card-body">
            <div class="docs-feature-card-icon">✓</div>
            <div>
              <h4 class="docs-feature-card-title">Masonry Layout</h4>
              <p class="docs-feature-card-description">Masonry columns in a single scroll container: heights from the model; only visible cards are mounted.</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. Quick Start -->
    <section id="quick-start">
      <h2 class="docs-section-header">
        <a href="#quick-start" aria-label="Link to Quick Start section">
          Quick Start
        </a>
      </h2>
      <div class="prose prose-sm @4xl:prose-md max-w-none">
        <p>
          The engine and the adapters are separate packages. Install the adapter for the framework you use; the next
          section has the command and a first component for each one, behind the framework tabs.
        </p>
        <p>
          The reference below uses the Vue adapter's template syntax. The engine props, sizing rules, extensions,
          measurement and coordinate scaling are shared by all five packages.
        </p>
      </div>
      <CodeBlock
        class="docs-code-block"
        lang="bash"
        code="pnpm add @pdanpdan/virtual-scroll-vue
# or @pdanpdan/virtual-scroll-react, -solid, -svelte, -angular"
      />
    </section>

    <!-- 3b. Framework Adapters -->
    <section id="frameworks">
      <h2 class="docs-section-header">
        <a href="#frameworks" aria-label="Link to Framework Adapters section">
          Framework Adapters
        </a>
      </h2>
      <div class="prose prose-sm @4xl:prose-md max-w-none">
        <p>
          The engine, types and extensions live in <code>@pdanpdan/virtual-scroll-core</code>. Each adapter wraps it
          with the framework's own component and state primitive, so props, measured sizes, coordinate scaling and
          extensions behave the same. Use the tabs for the install command and a first component.
        </p>
      </div>
      <FrameworkTabs
        :frameworks="[
          { id: 'vue', label: 'Vue 3' },
          { id: 'react', label: 'React' },
          { id: 'solid', label: 'Solid' },
          { id: 'svelte', label: 'Svelte' },
          { id: 'angular', label: 'Angular' },
        ]"
        initial="vue"
      >
        <template #default="{ active }">
          <CodeBlock
            v-if="active === 'vue'"
            class="docs-code-block"
            lang="bash"
            code="pnpm add @pdanpdan/virtual-scroll-vue"
          />
          <CodeBlock
            v-else-if="active === 'react'"
            class="docs-code-block"
            lang="bash"
            code="pnpm add @pdanpdan/virtual-scroll-react"
          />
          <CodeBlock
            v-else-if="active === 'solid'"
            class="docs-code-block"
            lang="bash"
            code="pnpm add @pdanpdan/virtual-scroll-solid"
          />
          <CodeBlock
            v-else-if="active === 'svelte'"
            class="docs-code-block"
            lang="bash"
            code="pnpm add @pdanpdan/virtual-scroll-svelte"
          />
          <CodeBlock
            v-else
            class="docs-code-block"
            lang="bash"
            code="pnpm add @pdanpdan/virtual-scroll-angular"
          />

          <CodeBlock
            v-if="active === 'vue'"
            class="docs-code-block"
            lang="vue"
            code="&lt;script setup>
import { VirtualScroll } from '@pdanpdan/virtual-scroll-vue';
import '@pdanpdan/virtual-scroll-vue/style.css';

const items = Array.from({ length: 10_000 }, (_, i) => ({ id: i, label: `Item ${i}` }));
</script>

<template>
  <VirtualScroll :items=&quot;items&quot; :item-size=&quot;50&quot; class=&quot;h-96&quot;>
    <template #item=&quot;{ item }&quot;>{{ item.label }}</template>
  </VirtualScroll>
</template>"
          />
          <CodeBlock
            v-else-if="active === 'react'"
            class="docs-code-block"
            lang="tsx"
            code="import { VirtualScroll } from '@pdanpdan/virtual-scroll-react';

const items = Array.from({ length: 10_000 }, (_, i) => ({ id: i, label: `Item ${i}` }));

export function Demo() {
  return (
    <VirtualScroll
      items={items}
      itemSize={50}
      style={{ blockSize: 384 }}
      renderItem={(item) => <div>{item?.label}</div>}
    />
  );
}"
          />
          <CodeBlock
            v-else-if="active === 'solid'"
            class="docs-code-block"
            lang="tsx"
            code="import { VirtualScroll } from '@pdanpdan/virtual-scroll-solid';

const items = Array.from({ length: 10_000 }, (_, i) => ({ id: i, label: `Item ${i}` }));

export function Demo() {
  return (
    <div style=&quot;block-size: 384px&quot;>
      <VirtualScroll
        items={items}
        itemSize={50}
        renderItem={(item) => <div>{item?.label}</div>}
      />
    </div>
  );
}"
          />
          <CodeBlock
            v-else-if="active === 'svelte'"
            class="docs-code-block"
            lang="svelte"
            code="&lt;script lang=&quot;ts&quot;>
  import { VirtualScroll } from '@pdanpdan/virtual-scroll-svelte';
  import type { VirtualScrollProps } from '@pdanpdan/virtual-scroll-svelte';

  type Item = { id: number; label: string };
  const items: Item[] = Array.from({ length: 10_000 }, (_, i) => ({ id: i, label: `Item ${i}` }));
  const config: VirtualScrollProps<Item> = { items, itemSize: 50 };
</script>

<div style=&quot;block-size: 384px&quot;>
  <VirtualScroll props={config} let:item>
    <div>{item.item?.label}</div>
  </VirtualScroll>
</div>"
          />
          <CodeBlock
            v-else
            class="docs-code-block"
            lang="ts"
            code="import { Component } from '@angular/core';
import { VirtualScrollComponent } from '@pdanpdan/virtual-scroll-angular';

@Component({
  selector: 'app-demo',
  standalone: true,
  imports: [VirtualScrollComponent],
  template: `
    <div style=&quot;block-size: 384px&quot;>
      <virtual-scroll [props]=&quot;config&quot;>
        <ng-template #item let-item>{{ item?.label }}</ng-template>
      </virtual-scroll>
    </div>
  `,
})
export class DemoComponent {
  readonly items = Array.from({ length: 10_000 }, (_, i) => ({ id: i, label: `Item ${i}` }));
  readonly config = { items: this.items, itemSize: 50 };
}"
          />

          <div class="prose prose-sm @4xl:prose-md max-w-none mt-4">
            <p>
              Every adapter exposes the same engine features: lists and grids, the table component with flow mode
              and column pinning, masonry, keyboard navigation, extensions, the table/masonry virtual scrollbars, and a standalone <code>VirtualScrollbar</code>.
              Table and masonry are separate components in each package; the list component remains the render-prop
              surface described above.
            </p>
          </div>
        </template>
      </FrameworkTabs>
    </section>

    <!-- 4. Usage Modes -->
    <section id="usage-modes">
      <h2 class="docs-section-header">
        <a href="#usage-modes" aria-label="Link to Vue Usage Modes section">
          Vue Usage Modes
        </a>
      </h2>
      <p class="text-sm opacity-70 mb-4">
        The Vue adapter is the only one that ships raw `.vue` SFCs and a UMD bundle. The other adapters expose a
        compiled component plus a hook, signal or store, and a `/source` TypeScript entry; their package READMEs show those entry points.
      </p>
      <div class="docs-usage-grid">
        <div class="docs-usage-card docs-usage-card--compiled">
          <div class="docs-usage-card-body">
            <h3 class="docs-usage-card-title docs-usage-card-title--compiled">Compiled Component</h3>
            <p class="docs-usage-card-description">Recommended for most projects. Uses pre-compiled JavaScript.</p>
            <CodeBlock
              class="docs-code-block"
              lang="ts"
              code="import { VirtualScroll } from &quot;@pdanpdan/virtual-scroll-vue&quot;;
import &quot;@pdanpdan/virtual-scroll-vue/style.css&quot;;"
            />
            <p />
            <ul class="list-disc ps-5 text-xs @4xl:text-sm space-y-1 opacity-80">
              <li>Compatible with all modern bundlers.</li>
              <li><strong>Import the CSS yourself.</strong></li>
            </ul>
          </div>
        </div>

        <div class="docs-usage-card docs-usage-card--source">
          <div class="docs-usage-card-body">
            <h3 class="docs-usage-card-title docs-usage-card-title--source">Original Vue SFC</h3>
            <p class="docs-usage-card-description">Import the source and compile it with your own toolchain.</p>
            <CodeBlock
              class="docs-code-block"
              lang="ts"
              code="import VS from &quot;@pdanpdan/virtual-scroll-vue/VirtualScroll.vue&quot;;"
            />
            <p />
            <ul class="list-disc ps-5 text-xs @4xl:text-sm space-y-1 opacity-80">
              <li>Enables better tree-shaking in your build.</li>
              <li>Styles handled by your Vue loader.</li>
            </ul>
          </div>
        </div>

        <div class="docs-usage-card docs-usage-card--headless">
          <div class="docs-usage-card-body">
            <h3 class="docs-usage-card-title docs-usage-card-title--headless">Headless Composable</h3>
            <p class="docs-usage-card-description">You render the markup: the composable hands back the window to mount and the scroll state.</p>
            <CodeBlock
              class="docs-code-block"
              lang="ts"
              code="import { useVirtualScroll } from '@pdanpdan/virtual-scroll-vue';

const props = computed(() => ({ items: items.value, itemSize: 50, hostRef: scrollEl.value }));
const { renderedItems, scrollDetails } = useVirtualScroll(props);"
            />
            <p />
            <ul class="list-disc ps-5 text-xs @4xl:text-sm space-y-1 opacity-80">
              <li>Render <code>renderedItems</code> yourself, at the offsets it returns.</li>
              <li>Extensions go in the second argument - see <a href="#composables" class="link link-secondary">Composables</a>.</li>
            </ul>
          </div>
        </div>

        <div class="docs-usage-card docs-usage-card--cdn">
          <div class="docs-usage-card-body">
            <h3 class="docs-usage-card-title docs-usage-card-title--cdn">CDN Usage</h3>
            <p class="docs-usage-card-description">Use directly in the browser without a build step.</p>
            <CodeBlock
              class="docs-code-block"
              lang="html"
              code="&lt;script src=&quot;https://cdn.jsdelivr.net/npm/vue@3/dist/vue.global.prod.js&quot;&gt;&lt;/script&gt;
&lt;link rel=&quot;stylesheet&quot; href=&quot;https://cdn.jsdelivr.net/npm/@pdanpdan/virtual-scroll-vue/dist/virtual-scroll.css&quot;&gt;
&lt;script src=&quot;https://cdn.jsdelivr.net/npm/@pdanpdan/virtual-scroll-vue/dist/index.js&quot;&gt;&lt;/script&gt;"
            />
            <p />
            <ul class="list-disc ps-5 text-xs @4xl:text-sm space-y-1 opacity-80 mt-2">
              <li>No installation required.</li>
              <li>Available via <code>window.VirtualScroll</code>.</li>
            </ul>
          </div>
        </div>

        <div class="docs-usage-card docs-usage-card--cdn-examples">
          <div class="docs-usage-card-body">
            <h3 class="docs-usage-card-title docs-usage-card-title--cdn-examples">CDN Stand-alone Examples</h3>
            <p class="docs-usage-card-description text-xs">Stand-alone HTML pages that load Vue and the library from a CDN.</p>
            <div class="flex-1 overflow-auto mt-2">
              <ul class="grid grid-cols-1 @3xl:grid-cols-2 gap-x-4 gap-y-1 text-sm @4xl:text-base">
                <li><a href="/virtual-scroll/umd/index.html" target="_blank" data-vike="false" class="link link-primary font-bold">Main Index</a></li>
                <li><a href="/virtual-scroll/umd/essential-vertical-fixed.html" target="_blank" data-vike="false" class="link">Vertical Fixed</a></li>
                <li><a href="/virtual-scroll/umd/essential-vertical-dynamic.html" target="_blank" data-vike="false" class="link">Vertical Dynamic</a></li>
                <li><a href="/virtual-scroll/umd/essential-horizontal-fixed.html" target="_blank" data-vike="false" class="link">Horizontal Fixed</a></li>
                <li><a href="/virtual-scroll/umd/essential-horizontal-dynamic.html" target="_blank" data-vike="false" class="link">Horizontal Dynamic</a></li>
                <li><a href="/virtual-scroll/umd/essential-grid-fixed.html" target="_blank" data-vike="false" class="link">Grid Fixed</a></li>
                <li><a href="/virtual-scroll/umd/essential-grid-dynamic.html" target="_blank" data-vike="false" class="link">Grid Dynamic</a></li>
                <li><a href="/virtual-scroll/umd/feature-custom-scrollbar.html" target="_blank" data-vike="false" class="link">Custom Scrollbar</a></li>
                <li><a href="/virtual-scroll/umd/feature-infinite-scroll.html" target="_blank" data-vike="false" class="link">Infinite Scroll</a></li>
                <li><a href="/virtual-scroll/umd/feature-sticky-sections.html" target="_blank" data-vike="false" class="link">Sticky Sections</a></li>
                <li><a href="/virtual-scroll/umd/pattern-chat.html" target="_blank" data-vike="false" class="link">Chat Interface</a></li>
                <li><a href="/virtual-scroll/umd/pattern-table.html" target="_blank" data-vike="false" class="link">Semantic Table</a></li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>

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
          <h4 class="font-bold text-secondary mb-2">Usage with Composable</h4>
          <p class="text-xs opacity-70 mb-4 text-base-content">When using the low-level <code>useVirtualScroll</code> composable:</p>
          <CodeBlock
            class="docs-code-block font-mono text-[10px]"
            lang="ts"
            code="import {
  useVirtualScroll,
  useRtlExtension,
  useSnappingExtension
} from '@pdanpdan/virtual-scroll-vue';

const vs = useVirtualScroll(props, [
  useRtlExtension(),
  useSnappingExtension()
]);"
          />
        </div>
      </div>
    </section>

    <div class="divider opacity-30" />

    <!-- 5. VirtualScroll Component -->
    <section id="virtual-scroll">
      <h2 class="docs-section-header">
        <a href="#virtual-scroll" aria-label="Link to VirtualScroll Component (Vue) section">
          VirtualScroll Component (Vue)
        </a>
      </h2>
      <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-8">
        <p>
          The Vue component: pass items and an <code>item</code> slot, and it mounts the rows around the scroll
          position and recycles them while scrolling. It works vertically, horizontally and in grids, with the props
          and slots below. React, Solid, Svelte and Angular expose the same engine through their own component
          surfaces; the shared props are listed here, while slots are Vue-specific.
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
              <td>The array of items to render. Required. Entries may be <code>undefined</code> (e.g. <code>new Array(n)</code> for index-only lists): every index in range renders and the slot <code>item</code> is <code>undefined</code> for holes; only the visible window is ever accessed. Sizes follow the item they were measured on: appends and prepends keep them, removals, reorders and replacements re-measure and keep the first visible row in place.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">itemSize</code></td>
              <td><code>num | arr | fn | null</code></td>
              <td><code>{{ DEFAULT_ITEM_SIZE }}</code> (estimate)</td>
              <td>Fixed size, circular array pattern, or function. Omit it (or pass <code>0</code>/<code>null</code>) to measure rows with a <code>ResizeObserver</code>; <code>defaultItemSize</code> is only the pre-measure estimate. See the <a href="#sizing-guide" class="link">Sizing Guide</a>.</td>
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
              <td><code>{{ DEFAULT_COLUMN_WIDTH }}</code> (estimate)</td>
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
              <td>Range of items to pre-render. See <a href="#ssr-support" class="link">SSR Support</a>.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">loading</code></td>
              <td><code>boolean</code></td>
              <td><code>false</code></td>
              <td>While <code>true</code>, reveals the <code>#loading</code> slot (the slot stays mounted when provided and is hidden via CSS while <code>false</code>) and suppresses repeated <code>load</code> events.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">loadDistance</code></td>
              <td><code>number</code></td>
              <td><code>200</code></td>
              <td>Distance from the end to trigger the <code>load</code> event.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">snap</code></td>
              <td><code>bool | <a href="#snap-modes" class="link link-primary">SnapMode</a></code></td>
              <td><code>false</code></td>
              <td>Automatically align to nearest item after scroll stops. See <a href="#snap-modes" class="link link-primary font-bold">SnapMode</a>.</td>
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
              <td><code><a href="#alignments" class="link link-primary">ScrollAlignment</a> | <a href="#scroll-alignment-options" class="link link-primary">Options</a></code></td>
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
              <td>ARIA role for each item. Set to <code>'none'</code> to manually apply roles using <code><a href="#method-getitemariaprops" class="link link-primary">getItemAriaProps</a></code>.</td>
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
              <td>HTML tag for the scroll container, e.g. for semantic list markup. For tabular data use the <a href="#virtual-scroll-table" class="link link-primary font-bold">VirtualScrollTable</a> component.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">wrapperTag</code></td>
              <td><code>string</code></td>
              <td><code>'div'</code></td>
              <td>HTML tag for the items wrapper. Combine <code>'ul'</code>/<code>'ol'</code> with <code>itemTag: 'li'</code> for semantic lists. Tables should use the <a href="#virtual-scroll-table" class="link link-primary font-bold">VirtualScrollTable</a> component.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">itemTag</code></td>
              <td><code>string</code></td>
              <td><code>'div'</code></td>
              <td>HTML tag for each virtualized item (e.g. <code>'li'</code>). For table rows use <a href="#virtual-scroll-table" class="link link-primary font-bold">VirtualScrollTable</a>.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">headerTag</code></td>
              <td><code>string</code></td>
              <td><code>'div'</code></td>
              <td>HTML tag for the <code>header</code> slot wrapper (e.g. <code>'header'</code>). Tables use <a href="#virtual-scroll-table" class="link link-primary font-bold">VirtualScrollTable</a>, whose header slot renders the <code>&lt;thead&gt;</code>.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">footerTag</code></td>
              <td><code>string</code></td>
              <td><code>'div'</code></td>
              <td>HTML tag for the <code>footer</code> slot wrapper (e.g. <code>'footer'</code>). Tables use <a href="#virtual-scroll-table" class="link link-primary font-bold">VirtualScrollTable</a>, whose footer slot renders the <code>&lt;tfoot&gt;</code>.</td>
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
              <td><code>{{ DEFAULT_BUFFER }}</code></td>
              <td>Number of items to render outside the viewport.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">defaultItemSize</code></td>
              <td><code>number</code></td>
              <td><code>{{ DEFAULT_ITEM_SIZE }}</code></td>
              <td>Estimated size for items before measurement.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">defaultColumnWidth</code></td>
              <td><code>number</code></td>
              <td><code>{{ DEFAULT_COLUMN_WIDTH }}</code></td>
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
          * For a full list of props including advanced configuration, see the <a href="#virtual-scroll-props" class="link link-primary">VirtualScrollProps interface</a>.
        </div>
      </div>

      <h3 id="accessibility" class="docs-prop-header">
        <a href="#accessibility" aria-label="Link to Accessibility (ARIA) section">
          Accessibility (ARIA)
        </a>
      </h3>
      <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-8">
        <p>Roles and attributes are set automatically, so screen readers can follow the virtualized content: lists, grids and also <code>tree</code>, <code>listbox</code> and <code>menu</code> roles.</p>
        <p>With <a href="#props" class="link link-primary">keyboardActivation</a> in the item model - <code>'auto'</code> selects it for <code>listbox</code>, <code>menu</code> and <code>tree</code> - the container publishes <code>aria-activedescendant</code> pointing at the active item, and a polite live region announces the active position (<code>Item 21 of 100</code>) as it moves. <code>Enter</code>/<code>Space</code> and <code><a href="#method-handleitemactivate" class="link link-primary">handleItemActivate(index)</a></code> emit <code>itemActivate</code>. The attribute is set only while the active item is rendered; the index itself is kept and the reference returns when the item scrolls back into the window. When the list shrinks, the active index clamps to the last item. If a focused control inside a row unmounts, focus returns to the scroll container, unless another control already has focus.</p>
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
        <a href="#slots" aria-label="Link to Slots section">
          Slots
        </a>
      </h3>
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
            <li><code>isActive: boolean</code>: <code>true</code> for the item the keyboard navigation currently tracks as active (see <a href="#keyboard-navigation" class="link link-accent">Keyboard Navigation</a>). Nothing is active until the item model activates an item - the first arrow press does that - or <code><a href="#method-setactiveindex" class="link link-primary">setActiveIndex</a></code> / <code><a href="#method-handleitemactivate" class="link link-primary">handleItemActivate</a></code> select one explicitly.</li>
            <li><code>offset: { x, y }</code>: Calculated physical position in display units (DU).</li>
            <li><code>columnRange: <a href="#column-range" class="link link-accent">ColumnRange</a></code>: Precise indices and paddings for visible columns.</li>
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

      <h3 id="events" class="docs-prop-header">
        <a href="#events" aria-label="Link to Events section">
          Events
        </a>
      </h3>
      <div class="docs-table-container mb-10 text-base-content/80">
        <table class="docs-table">
          <thead>
            <tr>
              <th>Event</th>
              <th>Payload</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>scroll</code></td>
              <td><code><a href="#scroll-details" class="link link-primary">ScrollDetails&lt;T&gt;</a></code></td>
              <td>Emitted on every scroll position change.</td>
            </tr>
            <tr>
              <td><code>load</code></td>
              <td><code>'vertical' | 'horizontal'</code>, <code><a href="#load-details" class="link link-primary">LoadDetails</a></code></td>
              <td>Emitted when the scroll position comes within <code>loadDistance</code> of the end on that axis; suppressed while <code>loading</code> is <code>true</code> and while the axis is still flinging faster than <code>flingVelocity</code>. The second argument carries <code>{ velocity, direction }</code> - the scroll velocity in VU/ms and the travel direction (<code>'start' | 'end' | null</code>).</td>
            </tr>
            <tr>
              <td><code>itemActivate</code></td>
              <td><code>index: number</code>, <code>item: T | undefined</code></td>
              <td>Emitted when the active item is activated with <code>Enter</code>/<code>Space</code>, or from an explicit <a href="#method-handleitemactivate" class="link link-primary font-semibold">handleItemActivate(index)</a> call (e.g. a click in the item slot). Only emitted in the item activation model.</td>
            </tr>
            <tr>
              <td><code>visibleRangeChange</code></td>
              <td><code>{ start, end, colStart, colEnd }</code></td>
              <td>Emitted when the set of rendered indices changes.</td>
            </tr>
          </tbody>
        </table>
      </div>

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
            <span class="docs-kbd-description">Scroll to the last row and column, including the loading slot size when a <code>#loading</code> slot is present.</span>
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
            <span class="docs-kbd-description">Activate the active item, emitting <a href="#events" class="link link-primary">itemActivate</a>. The same happens when you call <a href="#method-handleitemactivate" class="link link-primary">handleItemActivate(index)</a>, e.g. from a click in the item slot.</span>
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
              <td>Containers for header and footer slots.</td>
            </tr>
            <tr>
              <td><code>.virtual-scroll-loading</code></td>
              <td>Container for the loading slot.</td>
            </tr>
            <tr>
              <td><code>.virtual-scroll-loading--hidden</code></td>
              <td>Applied to the loading slot while <code>loading</code> is false: hides it with <code>visibility: hidden</code> while keeping its space (the slot is always rendered when provided).</td>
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
              <td>Applied by the <code>VirtualScrollTable</code> component.</td>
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
          The default <code>VirtualScrollbar</code> can be styled using the following CSS variables:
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
          The reactive state and methods available through a template <code>ref</code>; the instance type is
          <code>VirtualScrollInstance&lt;T&gt;</code>.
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
          <p class="docs-link-description">All component props are available on the instance.</p>
        </a>
        <a href="#scroll-details" class="docs-link-card">
          <code class="docs-property-name">scrollDetails</code>
          <p class="docs-link-description">Full reactive state of the virtualizer.</p>
        </a>
        <a href="#keyboard-navigation" class="docs-link-card">
          <code class="docs-property-name">activeIndex</code>
          <p class="docs-link-description">Index of the item tracked by keyboard navigation, <code>-1</code> when none.</p>
        </a>
        <a href="#column-range" class="docs-link-card">
          <code class="docs-property-name">columnRange</code>
          <p class="docs-link-description">Visible column indices and paddings.</p>
        </a>
        <a href="#is-hydrated" class="docs-link-card">
          <code class="docs-property-name">isHydrated</code>
          <p class="docs-link-description">Mounted and ready for virtualization.</p>
        </a>
        <a href="#is-rtl" class="docs-link-card">
          <code class="docs-property-name">isRtl</code>
          <p class="docs-link-description">Right-to-Left mode active.</p>
        </a>
        <a href="#scrollbar-slot-props" class="docs-link-card">
          <code class="docs-property-name">scrollbarPropsVertical</code>
          <p class="docs-link-description">Reactive vertical scrollbar properties.</p>
        </a>
        <a href="#scrollbar-slot-props" class="docs-link-card">
          <code class="docs-property-name">scrollbarPropsHorizontal</code>
          <p class="docs-link-description">Reactive horizontal scrollbar properties.</p>
        </a>
        <a href="#scale-factors" class="docs-link-card">
          <code class="docs-property-name">scaleX / scaleY</code>
          <p class="docs-link-description">Current coordinate scaling factors.</p>
        </a>
        <a href="#component-offset" class="docs-link-card">
          <code class="docs-property-name">componentOffset</code>
          <p class="docs-link-description">Absolute offset of the component within its container.</p>
        </a>
        <a href="#rendered-dimensions" class="docs-link-card">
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
        <a href="#method-scrolltoindex" class="docs-link-card">
          <code class="docs-method-name text-xs">scrollToIndex()</code>
          <p class="docs-link-description">Scroll to a specific row/column.</p>
        </a>
        <a href="#method-scrolltooffset" class="docs-link-card">
          <code class="docs-method-name text-xs">scrollToOffset()</code>
          <p class="docs-link-description">Scroll to precise pixel position.</p>
        </a>
        <a href="#method-stopprogrammaticscroll" class="docs-link-card">
          <code class="docs-method-name text-xs">stopProgrammaticScroll()</code>
          <p class="docs-link-description">Halt smooth scroll animations.</p>
        </a>
        <a href="#method-setactiveindex" class="docs-link-card">
          <code class="docs-method-name text-xs">setActiveIndex()</code>
          <p class="docs-link-description">Set (<code>null</code> clears) the active item without scrolling.</p>
        </a>
        <a href="#method-handleitemactivate" class="docs-link-card">
          <code class="docs-method-name text-xs">handleItemActivate()</code>
          <p class="docs-link-description">Mark an item active and emit <code>itemActivate</code>.</p>
        </a>
        <a href="#method-getcolumnwidth" class="docs-link-card">
          <code class="docs-method-name text-xs">getColumnWidth()</code>
          <p class="docs-link-description">Get calculated width of a column.</p>
        </a>
        <a href="#method-getrowheight" class="docs-link-card">
          <code class="docs-method-name text-xs">getRowHeight()</code>
          <p class="docs-link-description">Get calculated height of a row.</p>
        </a>
        <a href="#method-getrowoffset" class="docs-link-card">
          <code class="docs-method-name text-xs">getRowOffset()</code>
          <p class="docs-link-description">Get virtual offset of a row.</p>
        </a>
        <a href="#method-getcolumnoffset" class="docs-link-card">
          <code class="docs-method-name text-xs">getColumnOffset()</code>
          <p class="docs-link-description">Get virtual offset of a column.</p>
        </a>
        <a href="#method-getitemoffset" class="docs-link-card">
          <code class="docs-method-name text-xs">getItemOffset()</code>
          <p class="docs-link-description">Get virtual offset of an item.</p>
        </a>
        <a href="#method-getitemsize" class="docs-link-card">
          <code class="docs-method-name text-xs">getItemSize()</code>
          <p class="docs-link-description">Get item size along scroll axis.</p>
        </a>
        <a href="#method-getrowindexat" class="docs-link-card">
          <code class="docs-method-name text-xs">getRowIndexAt()</code>
          <p class="docs-link-description">Get row index at virtual offset.</p>
        </a>
        <a href="#method-getcolindexat" class="docs-link-card">
          <code class="docs-method-name text-xs">getColumnIndexAt()</code>
          <p class="docs-link-description">Get column index at virtual offset.</p>
        </a>
        <a href="#method-getitemariaprops" class="docs-link-card">
          <code class="docs-method-name text-xs">getItemAriaProps()</code>
          <p class="docs-link-description">Get ARIA attributes for an item.</p>
        </a>
        <a href="#method-getcellariaprops" class="docs-link-card">
          <code class="docs-method-name text-xs">getCellAriaProps()</code>
          <p class="docs-link-description">Get ARIA attributes for a cell.</p>
        </a>
        <a href="#method-refresh" class="docs-link-card">
          <code class="docs-method-name text-xs">refresh()</code>
          <p class="docs-link-description">Reset all dynamic measurements.</p>
        </a>
        <a href="#method-updatedirection" class="docs-link-card">
          <code class="docs-method-name text-xs">updateDirection()</code>
          <p class="docs-link-description">Trigger RTL/LTR detection.</p>
        </a>
        <a href="#method-updatehostoffset" class="docs-link-card">
          <code class="docs-method-name text-xs">updateHostOffset()</code>
          <p class="docs-link-description">Recalculate container position.</p>
        </a>
        <a href="#method-remeasureitem" class="docs-link-card">
          <code class="docs-method-name text-xs">remeasureItem()</code>
          <p class="docs-link-description">Re-read one rendered item.</p>
        </a>
        <a href="#method-updateitemsize" class="docs-link-card">
          <code class="docs-method-name text-xs">updateItemSize()</code>
          <p class="docs-link-description">Manually register measurement.</p>
        </a>
        <a href="#method-updateitemsizes" class="docs-link-card">
          <code class="docs-method-name text-xs">updateItemSizes()</code>
          <p class="docs-link-description">Batch register measurements.</p>
        </a>
      </div>
    </section>

    <div class="divider opacity-30" />

    <!-- 5.1 VirtualScrollbar Component -->
    <section id="virtual-scroll-table">
      <h2 class="docs-section-header">
        <a href="#virtual-scroll-table" aria-label="Link to VirtualScrollTable Component section">
          VirtualScrollTable Component
        </a>
      </h2>
      <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-8">
        <p>
          For tabular data, use the dedicated <code>VirtualScrollTable</code> component: it renders real
          <code>&lt;table&gt;</code>/<code>&lt;tbody&gt;</code>/<code>&lt;tr&gt;</code> markup, keeps the virtual offsets
          with spacer rows in table flow (<code>flowTable</code>) or with absolutely positioned rows, measures dynamic
          row heights, and provides the <code>header</code>, <code>footer</code> and <code>item</code> slots. A table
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
              <td>Measure and reserve the <code>header</code>/<code>footer</code> slots; the row groups stick to the viewport edges.</td>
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
          <code>VirtualScrollTable</code> is the same component with table markup - everything on
          <code>VirtualScroll</code> still applies unless noted here:
        </p>
        <ul class="list-disc ps-5 space-y-2">
          <li>
            <strong>Slots</strong>: the same <code>item</code>, <code>header</code>, <code>footer</code>,
            <code>loading</code> and <code>scrollbar</code> slots. The <code>item</code> slot receives the same scoped
            props (item, index, sticky flags, offsets, column range helpers). In table mode the slot content is
            rendered inside the row elements provided by the component, so items slot in <code>&lt;td&gt;</code> cells
            and header/footer slot in <code>&lt;th&gt;</code>/<code>&lt;td&gt;</code> cells. See
            <a href="#slots" class="link link-primary font-bold">Slots</a>.
          </li>
          <li>
            <strong>Events</strong>: identical <code>scroll</code>, <code>visibleRangeChange</code>, <code>load</code>
            and <code>itemActivate</code> events (a table tracks an active row only with
            <code>keyboardActivation: 'item'</code>). See <a href="#events" class="link link-primary font-bold">Events</a>.
          </li>
          <li>
            <strong>Exposed instance (via ref)</strong>: the same methods and state - <code><a href="#method-scrolltoindex" class="link link-primary">scrollToIndex</a></code>,
            <a href="#method-scrolltooffset" class="link font-bold text-secondary">scrollToOffset</a>, <code><a href="#method-refresh" class="link link-primary">refresh</a></code>, <code><a href="#method-updateitemsizes" class="link link-primary">updateItemSizes</a></code>,
            <code><a href="#method-stopprogrammaticscroll" class="link link-primary">stopProgrammaticScroll</a></code>, <code>scrollDetails</code>, <code>isHydrated</code>,
            <code><a href="#method-getitemoffset" class="link link-primary">getItemOffset</a></code>/<code><a href="#method-getitemsize" class="link link-primary">getItemSize</a></code> and the rest - plus table constants
            (<code>isTable: true</code>, <code>itemTag: 'tr'</code>, <code>containerTag: 'table'</code>,
            <code>wrapperTag: 'tbody'</code>) and the table-only props it exposes
            (<code>flowTable</code>, <code>autoSizeColumns</code>, <code>columnWidths</code>) - not the tag props.
            The instance type is <code>VirtualScrollTableInstance&lt;T&gt;</code>. See
            <a href="#methods" class="link link-primary font-bold">Methods</a>.
          </li>
          <li>
            <strong>Props</strong>: the shared base surface applies unchanged - <code>items</code>,
            <code>itemSize</code> (uniform or dynamic), <code>bufferBefore</code>/<code>bufferAfter</code>,
            <code>initialScrollIndex</code>/<code>initialScrollAlign</code>, <code>restoreScrollOnPrepend</code>,
            <code>infiniteScroll</code>-related props (<code>loadDistance</code>, <code>loading</code>),
            <code>ssrRange</code>, <code>debug</code>, <code>role</code>/ARIA props and <code>rtl</code>.
            Tag customization (<code>containerTag</code>/<code>wrapperTag</code>/<code>itemTag</code>) lives on
            <code>VirtualScroll</code> for semantic lists (e.g. <code>ul/ol &gt; li</code>). On
            <code>VirtualScrollTable</code> the container, wrapper and row elements are fixed to their semantic
            table tags - use this component for tabular data. Grid/gap/sticky-index/scroll-padding props are not
            part of the table flow surface (they fall
            back to absolute rows), and <code>direction</code> is vertical. See
            <a href="#props" class="link link-primary font-bold">Props</a>.
          </li>
          <li>
            <strong>Behavior &amp; theming</strong>: the same engine wiring - keyboard navigation, coordinate
            scaling, custom scrollbar slot support, sticky measurements, prepend restoration - and the same CSS
            classes and <a href="#css-variables" class="link link-primary font-bold">CSS variables</a>. The snap
            caveat above applies.
          </li>
        </ul>
      </div>
    </section>

    <section id="virtual-scroll-masonry">
      <h2 class="docs-section-header">
        <a href="#virtual-scroll-masonry" aria-label="Link to VirtualScrollMasonry Component section">
          VirtualScrollMasonry Component
        </a>
      </h2>
      <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-8">
        <p>
          <code>VirtualScrollMasonry</code> lays out a masonry grid inside a <strong>single</strong> native scroll
          container: columns are sized from the container width, each card goes to the shortest column, and only the
          cards around the scroll position are mounted. A <code><a href="#method-scrolltoindex" class="link link-primary">scrollToIndex</a></code> target is computed without
          mounting the cards in between.
        </p>
        <p>
          Heights come from the deterministic <code>itemHeight</code> oracle by default, so the layout is exact without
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
              <td>Array of data items to virtualize. May be sparse (<code>new Array(n)</code>): holes render and the slot <code>item</code> is <code>undefined</code> for them; only the rendered window is accessed.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">itemHeight</code></td>
              <td><code>fn(item, index, columnWidth)</code></td>
              <td>Required</td>
              <td>Canonical height oracle in px. MUST be deterministic - the same <code>(index, columnWidth)</code> must always return the same height - because placements are committed to a frontier chain and replayed from stored snapshots. Non-finite results fall back to <code>40</code>; finite non-positive results clamp to <code>1</code>.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">targetColumnWidth</code></td>
              <td><code>number</code></td>
              <td><code>{{ DEFAULT_MASONRY_TARGET_COLUMN_WIDTH }}</code></td>
              <td>Desired column width in px. The column count is derived from the container width so columns land as close as possible to this target; the actual width is fractional so the gutters divide the width exactly.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">minColumns</code> / <code class="docs-prop-name">maxColumns</code></td>
              <td><code>number</code></td>
              <td><code>{{ DEFAULT_MASONRY_MIN_COLUMNS }}</code> / <code>{{ DEFAULT_MASONRY_MAX_COLUMNS }}</code></td>
              <td>Column count bounds for the responsive reflow.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">measuredHeights</code></td>
              <td><code>boolean</code></td>
              <td><code>false</code></td>
              <td>Measure mounted cards with a <code>ResizeObserver</code> and drive the layout from the measured boxes instead of the oracle. Off: canonical oracle layout, nothing is measured. On: cards size to their content (the oracle height becomes the pre-measure minimum, so estimate-sized first mounts do not re-flow) and every accepted measurement re-lays-out with the topmost visible card re-anchored.</td>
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
              <td><code>{{ DEFAULT_MASONRY_GAP }}</code></td>
              <td>Spacing between cards in px, applied both between columns and between rows of the layout.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">segmentSize</code></td>
              <td><code>number</code></td>
              <td><code>{{ DEFAULT_MASONRY_SEGMENT_SIZE }}</code></td>
              <td>Items per layout segment - the cadence at which the real column frontier is snapshotted. Larger segments store less frontier state but make each layout step cross more items.</td>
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
        <a href="#masonry-slot" aria-label="Link to Item Slot section">
          Item Slot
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
              <td>Card size in px - the resolved column width and the layout-resolved height (oracle height in canonical mode; measured height with <code>measuredHeights</code>). In canonical mode render content to exactly fill the oracle height; with <code>measuredHeights</code> cards size to their content.</td>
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
          Available through a template <code>ref</code>; the instance type is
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
              <td><code class="docs-prop-name">scroll</code> (event)</td>
              <td><code>MasonryScrollDetails&lt;T&gt;</code></td>
              <td>Emitted on scroll and every layout change: rendered <code>items</code> (card geometry), <code>currentIndex</code>/<code>currentEndIndex</code>, <code>range</code>, <code>scrollOffset</code>/<code>displayScrollOffset</code> (y), <code>viewportSize</code>, <code>totalSize</code>, <code>columnRange</code> and scrolling flags.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">scrollDetails</code></td>
              <td><code>MasonryScrollDetails&lt;T&gt;</code></td>
              <td>Current scroll state (same shape as the <code>scroll</code> event payload).</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">columns</code> / <code class="docs-prop-name">columnWidth</code></td>
              <td><code>number</code></td>
              <td>Live resolved column count and column width in px (0 until the container is measured) - e.g. for <code>srcset</code> candidates or text budgets.</td>
            </tr>
            <tr>
              <td><code class="docs-prop-name">totalHeight</code> / <code class="docs-prop-name">totalHeightExact</code></td>
              <td><code>number</code> / <code>boolean</code></td>
              <td>Content height in px - extrapolated from the known frontier prefix until the chain reaches the end, then exact. End-anchored scrolls re-clamp as estimates settle.</td>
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
              <td>Drop every cached frontier and re-layout from the current anchor - after in-place item edits or oracle changes.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90">
        <h4 class="docs-prop-subheader">Sizing contract &amp; limitations</h4>
        <ul class="list-disc ps-5 space-y-2">
          <li>In canonical mode cards must render at exactly the oracle height - reserve media space (<code>aspect-ratio</code>, fixed model heights) and never rely on DOM measurement. With <code>measuredHeights</code>, cards size to their content and only mounted cards are measured (unmounted regions keep the oracle estimate).</li>
          <li>Vertical axis only: no RTL, horizontal, or <code>both</code> mode and no coordinate scaling, so datasets stay below the browser's ~10M px scroll limit.</li>
          <li>Not available for SSR pre-rendering: content mounts after the container is measured. Extensions/snap/sticky/loading of the list engine do not apply.</li>
        </ul>
      </div>
    </section>

    <section id="virtual-scrollbar">
      <h2 class="docs-section-header">
        <a href="#virtual-scrollbar" aria-label="Link to VirtualScrollbar Component section">
          VirtualScrollbar Component
        </a>
      </h2>
      <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90">
        <p>
          An overlay scrollbar with one implementation across browsers, usable on its own or inside
          <code>VirtualScroll</code>. See the
          <a href="/feature-independent-scrollbars" class="link link-primary font-bold">Independent Scrollbars example</a>
          for it working without any virtualization.
        </p>
      </div>

      <CodeBlock
        class="docs-code-block mb-8"
        lang="vue"
        line-numbers
        code="&lt;script setup>
import { VirtualScrollbar } from &quot;@pdanpdan/virtual-scroll-vue&quot;;
import { ref } from &quot;vue&quot;;

const scrollX = ref(0);
const scrollY = ref(0);
</script>

<template>
<div class=&quot;relative overflow-hidden h-96&quot;>
  &amp;lt;!-- Vertical Scrollbar -->
  <VirtualScrollbar
    axis=&quot;vertical&quot;
    :total-size=&quot;10000&quot;
    :viewport-size=&quot;400&quot;
    :position=&quot;scrollY&quot;
    @scroll-to-offset=&quot;val => scrollY = val&quot;
  />

  &amp;lt;!-- Horizontal Scrollbar -->
  <VirtualScrollbar
    axis=&quot;horizontal&quot;
    :total-size=&quot;10000&quot;
    :viewport-size=&quot;800&quot;
    :position=&quot;scrollX&quot;
    @scroll-to-offset=&quot;val => scrollX = val&quot;
  />
</div>
</template>"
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
              <td>Optional callback invoked with the new offset on user interaction, right before the <code>scrollToOffset</code> event fires.</td>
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
              <th>Event</th>
              <th>Payload</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>scroll-to-offset</code></td>
              <td><code>number</code></td>
              <td>Emitted when the user interacts with the scrollbar to change position.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <div class="divider opacity-30" />

    <!-- 6. Composables -->
    <section id="composables">
      <h2 class="docs-section-header">
        <a href="#composables" aria-label="Link to Composables section">
          Composables
        </a>
      </h2>

      <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-10">
        <p>
          These composables are imported from the package root, except
          <code>useVirtualScrollSizes</code>: it is the sizing layer the engine builds on and lives in
          <code>@pdanpdan/virtual-scroll-vue/internal</code>. The pure calculation layer (<code>calculate*</code>),
          the DOM scroll helpers, the masonry layout engine and their parameter bags live in that same entry:
          they are what the components are built on and they carry <strong>no compatibility guarantee</strong> -
          shapes and signatures may change in any release, including a patch.
          <code>FenwickTree</code>, the structure the sizing layer builds on, is exported from the root.
        </p>
      </div>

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
          class="docs-code-block mb-8 font-mono"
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
          <p>Accepts a <code>MaybeRefOrGetter</code> to a <code><a href="#virtual-scroll-props" class="link link-primary font-semibold">VirtualScrollProps</a></code> object.</p>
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
                <td><code>Ref&lt;<a href="#rendered-item" class="link font-bold text-primary">RenderedItem</a>&lt;T&gt;[]&gt;</code></td>
                <td>List of items to render in the current buffer.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">scrollDetails</code></td>
                <td><code>Ref&lt;<a href="#scroll-details" class="link font-bold text-primary">ScrollDetails</a>&lt;T&gt;&gt;</code></td>
                <td>Full reactive state of the virtual scroll system.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">columnRange</code></td>
                <td><code>Ref&lt;<a href="#column-range" class="link font-bold text-primary">ColumnRange</a>&gt;</code></td>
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
                <td><a href="#method-setactiveindex" class="link font-bold text-secondary">setActiveIndex</a></td>
                <td><code>Function</code></td>
                <td>Sets (<code>null</code> clears) the active item without scrolling, so a click or an external selection can be synced in.</td>
              </tr>
              <tr>
                <td><a href="#method-handleitemactivate" class="link font-bold text-secondary">handleItemActivate</a></td>
                <td><code>Function</code></td>
                <td>Marks an item active and calls <code>onActivate</code> (emits <code>itemActivate</code> on the component).</td>
              </tr>
              <tr>
                <td><a href="#method-scrolltoindex" class="link font-bold text-secondary">scrollToIndex</a></td>
                <td><code>Function</code></td>
                <td>Programmatic scroll to a specific index. End-anchored scrolls re-clamp while settling measurements move the real end, so a first jump to the end lands flush on dynamic lists.</td>
              </tr>
              <tr>
                <td><a href="#method-scrolltooffset" class="link font-bold text-secondary">scrollToOffset</a></td>
                <td><code>Function</code></td>
                <td>Programmatic scroll to a pixel offset.</td>
              </tr>
              <tr>
                <td><a href="#method-stopprogrammaticscroll" class="link font-bold text-secondary">stopProgrammaticScroll</a></td>
                <td><code>Function</code></td>
                <td>Cancel any active smooth scroll animation.</td>
              </tr>
              <tr>
                <td><a href="#method-handlescrollcorrection" class="link font-bold text-secondary">handleScrollCorrection</a></td>
                <td><code>Function</code></td>
                <td>Adjust scroll position to compensate for measurement changes.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">scrollCorrection</code></td>
                <td><code>Ref&lt;Point&gt;</code></td>
                <td>Correction the engine applied to the scroll position when sizes above the window changed; extensions and drag emulation use it to keep their own origin in sync.</td>
              </tr>
              <tr>
                <td><a href="#method-refresh" class="link font-bold text-secondary">refresh</a></td>
                <td><code>Function</code></td>
                <td>Resets all measurements and state.</td>
              </tr>
              <tr>
                <td><a href="#method-remeasureitem" class="link font-bold text-secondary">remeasureItem</a></td>
                <td><code>Function</code></td>
                <td>Re-read the size of one rendered item from its element.</td>
              </tr>
              <tr>
                <td><a href="#method-updateitemsize" class="link font-bold text-secondary">updateItemSize</a></td>
                <td><code>Function</code></td>
                <td>Register a manual item measurement.</td>
              </tr>
              <tr>
                <td><a href="#method-updateitemsizes" class="link font-bold text-secondary">updateItemSizes</a></td>
                <td><code>Function</code></td>
                <td>Register multiple manual item measurements.</td>
              </tr>
              <tr>
                <td><a href="#method-updatehostoffset" class="link font-bold text-secondary">updateHostOffset</a></td>
                <td><code>Function</code></td>
                <td>Force update the container's relative position.</td>
              </tr>
              <tr>
                <td><a href="#method-updatedirection" class="link font-bold text-secondary">updateDirection</a></td>
                <td><code>Function</code></td>
                <td>Manually trigger direction (LTR/RTL) detection.</td>
              </tr>
              <tr>
                <td><a href="#method-getcolumnwidth" class="link font-bold text-secondary">getColumnWidth</a></td>
                <td><code>Function</code></td>
                <td>Helper to get a column's width.</td>
              </tr>
              <tr>
                <td><a href="#method-getrowheight" class="link font-bold text-secondary">getRowHeight</a></td>
                <td><code>Function</code></td>
                <td>Helper to get a row's height.</td>
              </tr>
              <tr>
                <td><a href="#method-getrowoffset" class="link font-bold text-secondary">getRowOffset</a></td>
                <td><code>Function</code></td>
                <td>Helper to get a row's virtual offset (VU).</td>
              </tr>
              <tr>
                <td><a href="#method-getcolumnoffset" class="link font-bold text-secondary">getColumnOffset</a></td>
                <td><code>Function</code></td>
                <td>Helper to get a column's virtual offset (VU).</td>
              </tr>
              <tr>
                <td><a href="#method-getitemoffset" class="link font-bold text-secondary">getItemOffset</a></td>
                <td><code>Function</code></td>
                <td>Helper to get an item's virtual offset (VU).</td>
              </tr>
              <tr>
                <td><a href="#method-getitemsize" class="link font-bold text-secondary">getItemSize</a></td>
                <td><code>Function</code></td>
                <td>Helper to get an item's size along scroll axis (VU).</td>
              </tr>
              <tr>
                <td><a href="#method-getrowindexat" class="link font-bold text-secondary">getRowIndexAt</a></td>
                <td><code>Function</code></td>
                <td>Helper to get the row (or item) index at a vertical virtual offset (VU).</td>
              </tr>
              <tr>
                <td><a href="#method-getcolindexat" class="link font-bold text-secondary">getColumnIndexAt</a></td>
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
            <a href="#virtual-scroll-masonry" class="link link-primary font-semibold">VirtualScrollMasonry</a>.
            It derives the column geometry from the container width, places each card on the shortest column, mounts
            only the cards near the scroll position, and keeps the topmost visible card in place across relayouts.
            Headless users provide their own scrollable element through the <code>hostRef</code> prop.
          </p>
        </div>

        <CodeBlock
          class="docs-code-block mb-8 font-mono"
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
            <a href="#virtual-scroll-masonry" class="link link-primary font-semibold">VirtualScrollMasonryProps</a>
            object (the component prop set plus <code>hostRef</code>). Returns <code>renderedCards</code>,
            <code>scrollDetails</code>, <code>columns</code>, <code>columnWidth</code>, <code>totalHeight</code>,
            <code>totalHeightExact</code>, <code><a href="#method-scrolltoindex" class="link link-primary">scrollToIndex</a></code>, <code><a href="#method-scrolltooffset" class="link link-primary">scrollToOffset</a></code>,
            <code><a href="#method-refresh" class="link link-primary">refresh</a></code> and the reactive <code>internalState</code> (scrollY, viewport size, scrolling
            flags) - see the
            <a href="#masonry-exposed" class="link link-primary font-semibold">component members</a> for the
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
          class="docs-code-block mb-8 font-mono"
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
          <p>Accepts a <code>MaybeRefOrGetter</code> to a <code><a href="#use-virtual-scroll-sizes-props" class="link link-primary font-semibold">UseVirtualScrollSizesProps</a></code> object.</p>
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
                <td><code><a href="#fenwick-tree" class="link link-primary">FenwickTree</a></code></td>
                <td>Prefix sum trees for item sizes.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">columnSizes</code></td>
                <td><code><a href="#fenwick-tree" class="link link-primary">FenwickTree</a></code></td>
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
                <td><a href="#method-getitembasesize" class="link font-bold text-secondary">getItemBaseSize</a></td>
                <td><code>Function</code></td>
                <td>Helper to get item size from props.</td>
              </tr>
              <tr>
                <td><a href="#method-getsizeat" class="link font-bold text-secondary">getSizeAt</a></td>
                <td><code>Function</code></td>
                <td>Helper to get current size at index.</td>
              </tr>
              <tr>
                <td><a href="#method-initializesizes" class="link font-bold text-secondary">initializeSizes</a></td>
                <td><code>Function</code></td>
                <td>Setup trees from component props.</td>
              </tr>
              <tr>
                <td><a href="#method-updateitemsizes" class="link font-bold text-secondary">updateItemSizes</a></td>
                <td><code>Function</code></td>
                <td>Batch register measurements and trigger corrections.</td>
              </tr>
              <tr>
                <td><a href="#method-refresh" class="link font-bold text-secondary">refresh</a></td>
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
          class="docs-code-block mb-8 font-mono"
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
          <p>Accepts a <code>MaybeRefOrGetter</code> to a <code><a href="#use-virtual-scrollbar-props" class="link link-primary font-semibold">UseVirtualScrollbarProps</a></code> object.</p>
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
                <td><code>ComputedRef&lt;<a href="#scrollbar-slot-props" class="link link-primary">object</a>&gt;</code></td>
                <td><a href="#scrollbar-slot-props" class="link link-primary">Attributes and listeners</a> for the track element. Includes <code>class</code> and <code>style</code>.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">thumbProps</code></td>
                <td><code>ComputedRef&lt;<a href="#scrollbar-slot-props" class="link link-primary">object</a>&gt;</code></td>
                <td><a href="#scrollbar-slot-props" class="link link-primary">Attributes and listeners</a> for the thumb element. Includes <code>class</code> and <code>style</code>.</td>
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
          class="docs-code-block mb-8 font-mono"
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
                <td><a href="#method-handlepointerdown" class="link font-bold text-secondary">handlePointerDown</a> / <a href="#method-handlepointermove" class="link font-bold text-secondary">handlePointerMove</a> / <a href="#method-handlepointerup" class="link font-bold text-secondary">handlePointerUp</a></td>
                <td><code>Function</code></td>
                <td>Pointer event handlers to be bound to the scroll container.</td>
              </tr>
              <tr>
                <td><a href="#method-handlewheel" class="link font-bold text-secondary">handleWheel</a></td>
                <td><code>Function</code></td>
                <td>Wheel event handler to be bound to the scroll container.</td>
              </tr>
              <tr>
                <td><code class="docs-prop-name">shiftOrigin</code></td>
                <td><code>Function</code></td>
                <td>Moves the origin a drag measures from, so a measurement correction that shifted the content is not undone by the next pointer move. No-op while no drag is in progress.</td>
              </tr>
              <tr>
                <td><a href="#method-stopinertia" class="link font-bold text-secondary">stopInertia</a></td>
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
          class="docs-code-block mb-8 font-mono"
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
            <li><a href="#method-scrolltooffset" class="link font-bold text-secondary">scrollToOffset</a>: Scrolls to a pixel position. For the <code>End</code> key the composable requests extra range (<code>endExtraX</code> / <code>endExtraY</code> options) so the scroll clamp extends past the virtual content (the loading slot below the items).</li>
            <li><code>getLoadingSlotSize</code> (optional): Height of the loading slot. When provided, <code>End</code> includes it in the target so the last item plus the slot fit in the viewport.</li>
            <li><code>activationMode</code> (optional, accepts a ref or getter): <code>'viewport'</code> (default) scrolls the viewport only and tracks no active item; <code>'item'</code> moves a roving active item and exposes it through <code>activeIndex</code>/<code>isActive</code>/<code>aria-activedescendant</code>. The component derives it from the container role - see <a href="#props" class="link link-primary">keyboardActivation</a>.</li>
            <li><code>onActivate</code> (optional): Called with the item index when the active item is activated - <code>Enter</code>/<code>Space</code> on the container, or an explicit <code><a href="#method-handleitemactivate" class="link link-primary">handleItemActivate</a></code> call. Never called in <code>'viewport'</code> mode.</li>
            <li>The engine handles it drives - <code>props</code>, <code>scrollDetails</code>, <code><a href="#method-scrolltoindex" class="link link-primary">scrollToIndex</a></code>, <code><a href="#method-stopprogrammaticscroll" class="link link-primary">stopProgrammaticScroll</a></code> and the index/offset resolvers (<code><a href="#method-getrowheight" class="link link-primary">getRowHeight</a></code>, <code><a href="#method-getrowoffset" class="link link-primary">getRowOffset</a></code>, <code><a href="#method-getitemoffset" class="link link-primary">getItemOffset</a></code>, <code><a href="#method-getitemsize" class="link link-primary">getItemSize</a></code>, <code><a href="#method-getrowindexat" class="link link-primary">getRowIndexAt</a></code>, <code><a href="#method-getcolindexat" class="link link-primary">getColumnIndexAt</a></code>, etc.) - are the ones documented under <a href="#use-virtual-scroll" class="link link-primary">useVirtualScroll</a>.</li>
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
                <td><a href="#method-handlekeydown" class="link font-bold text-secondary">handleKeyDown</a></td>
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
                <td><a href="#method-setactiveindex" class="link font-bold text-secondary">setActiveIndex</a></td>
                <td><code>(index: number | null) =&gt; void</code></td>
                <td>Sets (<code>null</code> clears) the active item without scrolling, so a click or an external selection can be synced in.</td>
              </tr>
              <tr>
                <td><a href="#method-handleitemactivate" class="link font-bold text-secondary">handleItemActivate</a></td>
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
          class="docs-code-block mb-8 font-mono"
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
                <td><a href="#method-setitemref" class="link font-bold text-secondary">setItemRef</a></td>
                <td><code>Function</code></td>
                <td>Callback ref to be used on rendered items to track and measure them.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </section>

    <div class="divider opacity-30" />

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
            Pass them as the second argument of <code>useVirtualScroll(props, extensions)</code>; the components wire
            the built-ins in this order: <code>rtl</code>, <code>snapping</code>, <code>sticky</code>,
            <code>infinite-loading</code>, <code>prepend-restoration</code>, <code>coordinate-scaling</code>.
          </p>
        </div>

        <CodeBlock
          class="docs-code-block mb-8 font-mono"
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
            <code>methods</code> (<code><a href="#method-scrolltoindex" class="link link-primary">scrollToIndex</a></code>, <code><a href="#method-scrolltooffset" class="link link-primary">scrollToOffset</a></code>,
            <code><a href="#method-updatedirection" class="link link-primary">updateDirection</a></code>, <code><a href="#method-getrowindexat" class="link link-primary">getRowIndexAt</a></code>, <code><a href="#method-getcolindexat" class="link link-primary">getColumnIndexAt</a></code>,
            <code><a href="#method-getitemsize" class="link link-primary">getItemSize</a></code>, <code><a href="#method-getitembasesize" class="link link-primary">getItemBaseSize</a></code>, <code><a href="#method-getitemoffset" class="link link-primary">getItemOffset</a></code>,
            <code><a href="#method-getcolumnwidth" class="link link-primary">getColumnWidth</a></code>, <code><a href="#method-getcolumnoffset" class="link link-primary">getColumnOffset</a></code>, <code>getItemRawOffset</code>,
            <code><a href="#method-handlescrollcorrection" class="link link-primary">handleScrollCorrection</a></code>). On a grid the axis-specific resolvers differ:
            <code><a href="#method-getitemsize" class="link link-primary">getItemSize</a></code>/<code><a href="#method-getitemoffset" class="link link-primary">getItemOffset</a></code> describe rows and
            <code><a href="#method-getcolumnwidth" class="link link-primary">getColumnWidth</a></code>/<code><a href="#method-getcolumnoffset" class="link link-primary">getColumnOffset</a></code> describe columns.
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
          class="docs-code-block mb-8 font-mono"
          lang="ts"
          code="import { useRtlExtension, useVirtualScroll } from '@pdanpdan/virtual-scroll-vue';

const vs = useVirtualScroll(props, [
  useRtlExtension(),
]);"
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
          class="docs-code-block mb-8 font-mono"
          lang="ts"
          code="import { useSnappingExtension, useVirtualScroll } from '@pdanpdan/virtual-scroll-vue';

const vs = useVirtualScroll(props, [
  useSnappingExtension(),
]);"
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
            <li>Uses <code><a href="#method-scrolltoindex" class="link link-primary">scrollToIndex</a></code> with <code>behavior: 'smooth'</code> to perform the snap.</li>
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
          class="docs-code-block mb-8 font-mono"
          lang="ts"
          code="import { useStickyExtension, useVirtualScroll } from '@pdanpdan/virtual-scroll-vue';

const vs = useVirtualScroll(props, [
  useStickyExtension(),
]);"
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
            <li>Sticky items stick below the sticky header (and above the sticky footer): activation and the pushing effect are measured from the sticky start/end offsets (<code>stickyStartX</code>/<code>stickyStartY</code> on <a href="#sticky-params" class="link link-primary">StickyParams</a>).</li>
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
          class="docs-code-block mb-8 font-mono"
          lang="ts"
          code="import { useInfiniteLoadingExtension, useVirtualScroll } from '@pdanpdan/virtual-scroll-vue';

const vs = useVirtualScroll(props, [
  useInfiniteLoadingExtension({
    onLoad: (axis, { velocity, direction }) => {
      // velocity: VU per millisecond along the axis; direction: 'start' | 'end' | null
      void loadNextPage(axis, direction);
    },
    flingVelocity: 2, // skip while the axis is still flinging faster than this
    preload: 0, // VU added to the threshold while scrolling towards the end
  }),
]);"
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
                <td><code>(axis: 'vertical' | 'horizontal', details: <a href="#load-details" class="link link-primary">LoadDetails</a>) =&gt; void</code></td>
                <td>Callback triggered when a threshold is met. <code>details.velocity</code> is the scroll velocity along the axis in VU per millisecond and <code>details.direction</code> the travel direction (<code>'start' | 'end' | null</code>).</td>
              </tr>
              <tr>
                <td><code>flingVelocity</code> <span class="badge badge-sm badge-outline opacity-50 ms-1">Default <code>2</code></span></td>
                <td><code>number</code></td>
                <td>While the axis moves faster than this (VU/ms) the callback is skipped and fires once the scroll slows below it, so a fling cannot load several pages in one gesture.</td>
              </tr>
              <tr>
                <td><code>preload</code> <span class="badge badge-sm badge-outline opacity-50 ms-1">Default <code>0</code></span></td>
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
          class="docs-code-block mb-8 font-mono"
          lang="ts"
          code="import { usePrependRestorationExtension, useVirtualScroll } from '@pdanpdan/virtual-scroll-vue';

const vs = useVirtualScroll(props, [
  usePrependRestorationExtension(),
]);"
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
            <li>Uses <code><a href="#method-handlescrollcorrection" class="link link-primary">handleScrollCorrection</a></code> to silently adjust the scroll position before the next frame.</li>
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
          class="docs-code-block mb-8 font-mono"
          lang="ts"
          code="import { useSnapshotsExtension, useVirtualScroll } from '@pdanpdan/virtual-scroll-vue';

const snapshots = useSnapshotsExtension({
  storage: 'session', // 'memory' (default) | 'session' | 'local' | a Storage object
  key: 'virtual-scroll:snapshot', // storage key for the persistent modes
  autoSave: false, // save on every scroll end
});

const vs = useVirtualScroll(props, [
  snapshots,
]);

// When the list is left / unmounted:
snapshots.save();

// On a later visit, once the same items are in place again:
snapshots.restore();

// Forget the position for good:
snapshots.clear();"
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
                <td><code>storage</code> <span class="badge badge-sm badge-outline opacity-50 ms-1">Default <code>'memory'</code></span></td>
                <td><code>'memory' | 'session' | 'local' | Storage</code></td>
                <td>Where snapshots are persisted. <code>'memory'</code> keeps them inside the extension for the lifetime of the page; <code>'session'</code> / <code>'local'</code> use <code>sessionStorage</code> / <code>localStorage</code>; any other value must implement the <code>Storage</code> interface. A storage that is unavailable (SSR, privacy mode, quota exceeded) falls back to memory without throwing.</td>
              </tr>
              <tr>
                <td><code>key</code> <span class="badge badge-sm badge-outline opacity-50 ms-1">Default <code>'virtual-scroll:snapshot'</code></span></td>
                <td><code>string</code></td>
                <td>Storage key used by <code>'session'</code>, <code>'local'</code> and a custom <code>Storage</code>. Ignored in <code>'memory'</code> mode.</td>
              </tr>
              <tr>
                <td><code>autoSave</code> <span class="badge badge-sm badge-outline opacity-50 ms-1">Default <code>false</code></span></td>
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
                <td><code>() =&gt; <a href="#scroll-snapshot" class="link link-primary">ScrollSnapshot</a></code></td>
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
          class="docs-code-block mb-8 font-mono"
          lang="ts"
          code="import { useCoordinateScalingExtension, useVirtualScroll } from '@pdanpdan/virtual-scroll-vue';

const vs = useVirtualScroll(props, [
  useCoordinateScalingExtension(),
]);"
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

    <div class="divider opacity-30" />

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

      <div class="grid grid-cols-1 @4xl:grid-cols-2 gap-4 mb-12 text-base-content/80">
        <div id="scroll-direction" class="card bg-base-300 p-4 border border-base-content/5">
          <h4 id="scroll-direction-2" class="docs-prop-subheader text-primary mb-2">
            <a href="#scroll-direction-2" aria-label="Link to ScrollDirection section">
              ScrollDirection
            </a>
          </h4>
          <CodeBlock class="docs-code-block font-mono text-xs" lang="ts" code="'vertical' | 'horizontal' | 'both'" />
          <p class="text-[10px] opacity-60 mt-2 italic">Defines the virtualization axes for the VirtualScroll component.</p>
        </div>
        <div id="scroll-axis" class="card bg-base-300 p-4 border border-base-content/5">
          <h4 id="scroll-axis-2" class="docs-prop-subheader text-primary mb-2">
            <a href="#scroll-axis-2" aria-label="Link to ScrollAxis section">
              ScrollAxis
            </a>
          </h4>
          <CodeBlock class="docs-code-block font-mono text-xs" lang="ts" code="'vertical' | 'horizontal'" />
          <p class="text-[10px] opacity-60 mt-2 italic">Used specifically for individual scrollbar instances.</p>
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
            <a href="#use-snapshots-extension" class="link link-primary">snapshots extension</a>.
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
          <p>Core configuration properties shared between the component and the composables (a subset of the full prop tables above; <code>hostElement</code> is accepted by the composable only).</p>
        </div>
        <div class="docs-table-container overflow-x-auto text-base-content/80">
          <table class="table table-xs @4xl:table-sm table-zebra w-full min-w-150">
            <thead class="bg-base-300 text-base-content">
              <tr><th class="w-1/4">Property</th><th class="w-1/4">Type</th><th>Description</th></tr>
            </thead>
            <tbody class="text-xs opacity-90">
              <tr><td><code>items</code></td><td><code>T[]</code></td><td>Data source. Required.</td></tr>
              <tr><td><code>itemSize</code></td><td><code>num | arr | fn | null</code></td><td>Sizing logic (fixed, circular array pattern, or function). Omitted/<code>null</code> measures rows; the estimate before measurement is <code>{{ DEFAULT_ITEM_SIZE }}</code>px.</td></tr>
              <tr><td><code>direction</code></td><td><code><a href="#scroll-direction" class="link link-primary">ScrollDirection</a></code></td><td><code>'vertical' | 'horizontal' | 'both'</code>.</td></tr>
              <tr><td><code>bufferBefore</code> / <code>bufferAfter</code></td><td><code>number</code></td><td>Items outside viewport. Default: {{ DEFAULT_BUFFER }}.</td></tr>
              <tr><td><code>container</code></td><td><code>HTMLElement | Window</code></td><td>Scroll container. Defaults to component root.</td></tr>
              <tr><td><code>hostElement</code></td><td><code><a href="https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement" target="_blank" rel="noopener" class="link link-primary">HTMLElement</a></code></td><td>Reference for offset calculation (DU).</td></tr>
              <tr><td><code>ssrRange</code></td><td><code><a href="#ssr-support" class="link link-primary">SSRRange</a></code></td><td>Pre-rendered range for SSR.</td></tr>
              <tr><td><code>columnCount</code></td><td><code>number</code></td><td>Total columns for grid mode.</td></tr>
              <tr><td><code>columnWidth</code></td><td><code>num | arr | fn | null</code></td><td>Column sizing. Omitted/<code>null</code> measures columns; the estimate before measurement is <code>{{ DEFAULT_COLUMN_WIDTH }}</code>px.</td></tr>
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
            Part of the engine layer: import it from <code>@pdanpdan/virtual-scroll-vue/internal</code>; no
            compatibility guarantee.
          </p>
        </div>
        <div class="docs-table-container overflow-x-auto text-base-content/80">
          <table class="table table-xs @4xl:table-sm table-zebra w-full min-w-150">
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

      <!-- UseVirtualScrollbarProps -->
      <section id="use-virtual-scrollbar-props" class="mb-12">
        <h4 class="docs-prop-subheader">
          <a href="#use-virtual-scrollbar-props" aria-label="Link to UseVirtualScrollbarProps section">
            UseVirtualScrollbarProps
          </a>
        </h4>
        <div class="docs-table-container overflow-x-auto text-base-content/80">
          <table class="table table-xs @4xl:table-sm table-zebra w-full min-w-150">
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
                <td><code class="docs-prop-name">'auto'</code> <span class="badge badge-sm badge-outline opacity-50 ms-1">Default</span></td>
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

      <!-- UseVirtualScrollSizesProps -->
      <section id="use-virtual-scroll-sizes-props" class="mb-12">
        <h4 class="docs-prop-subheader">
          <a href="#use-virtual-scroll-sizes-props" aria-label="Link to UseVirtualScrollSizesProps section">
            UseVirtualScrollSizesProps
          </a>
        </h4>
        <div class="prose prose-sm max-w-none mb-4 opacity-80 italic text-base-content/70">
          <p>
            Config of the internal sizing composable - import it from
            <code>@pdanpdan/virtual-scroll-vue/internal</code>; no compatibility guarantee.
          </p>
        </div>
        <div class="docs-table-container overflow-x-auto text-base-content/80">
          <table class="table table-xs @4xl:table-sm table-zebra w-full min-w-150">
            <thead class="bg-base-300 text-base-content">
              <tr><th class="w-1/4">Property</th><th class="w-1/4">Type</th><th>Description</th></tr>
            </thead>
            <tbody class="text-xs opacity-90">
              <tr><td><code>props</code></td><td><code><a href="#virtual-scroll-props" class="link link-primary">VirtualScrollProps</a></code> or a ref/getter</td><td>Virtual scroll configuration; pass a ref or getter when it is derived, so bounds, axis and column count stay live.</td></tr>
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

      <h3 id="methods-3" class="docs-section-header text-2xl mt-24 text-secondary">
        <a href="#methods-3" aria-label="Link to Methods section">
          Methods
        </a>
      </h3>
      <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-8">
        <p>
          Detailed reference for the methods exposed on the <code>VirtualScroll</code> component instance (via a template <code>ref</code>) and for the helpers returned by the composables - the badge names the owning API. Methods on the instance are also returned by <code>useVirtualScroll</code>; helpers badged <code>useVirtualScrollSizes</code> belong to the internal sizing layer (<code>@pdanpdan/virtual-scroll-vue/internal</code>, no compatibility guarantee).
        </p>
      </div>

      <div class="space-y-8 mb-10">
        <!-- Method: scrollToIndex -->
        <div id="method-scrolltoindex" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">useVirtualScroll</span> scrollToIndex()
          </h4>
          <CodeBlock
            class="docs-code-block mb-4 font-mono text-xs"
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
              <table class="table table-xs w-full bg-base-200">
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
            <span class="badge badge-secondary">useVirtualScroll</span> scrollToOffset()
          </h4>
          <CodeBlock
            class="docs-code-block mb-4 font-mono text-xs"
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
              <table class="table table-xs w-full bg-base-200">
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
            <span class="badge badge-secondary">useVirtualScroll</span> refresh()
          </h4>
          <CodeBlock class="docs-code-block mb-4 font-mono text-xs" lang="ts" code="refresh(): void" />
          <div class="prose prose-sm max-w-none opacity-90">
            <p>Invalidates all cached measurements and triggers a full re-initialization. Use this if your item source data changes in a way that affects sizes without changing the <code>items</code> array reference.</p>
          </div>
        </div>

        <!-- Method: remeasureItem -->
        <div id="method-remeasureitem" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">useVirtualScroll</span> remeasureItem()
          </h4>
          <CodeBlock
            class="docs-code-block mb-4 font-mono text-xs"
            lang="ts"
            code="remeasureItem(index: number): boolean"
          />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Reads the current box of one rendered item and registers it as the item's size. Use it after content changes size without a resize the <code>ResizeObserver</code> can see, for example after replacing markup that was measured while hidden. The row keeps its DOM and focus. Returns <code>false</code> when the item is not rendered.</p>
            <div class="overflow-x-auto">
              <table class="table table-xs w-full bg-base-200">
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
            <span class="badge badge-secondary">useVirtualScroll</span> updateItemSize()
          </h4>
          <CodeBlock
            class="docs-code-block mb-4 font-mono text-xs"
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
              <table class="table table-xs w-full bg-base-200">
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
            <span class="badge badge-secondary">useVirtualScroll</span> updateItemSizes()
          </h4>
          <CodeBlock
            class="docs-code-block mb-4 font-mono text-xs"
            lang="ts"
            code="updateItemSizes(updates: Array<{ index: number; inlineSize: number; blockSize: number; element?: HTMLElement }>): void"
          />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Batched version of <code><a href="#method-updateitemsize" class="link link-primary">updateItemSize</a></code>. More efficient when many items are measured simultaneously.</p>
            <div class="overflow-x-auto">
              <table class="table table-xs w-full bg-base-200">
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
            <span class="badge badge-secondary">useVirtualScroll</span> updateHostOffset()
          </h4>
          <CodeBlock class="docs-code-block mb-4 font-mono text-xs" lang="ts" code="updateHostOffset(): void" />
          <div class="prose prose-sm max-w-none opacity-90">
            <p>Forces a recalculation of the host element's position relative to the scroll container. Call this if the layout changes in a way that shifts the component without triggering a resize event.</p>
          </div>
        </div>

        <!-- Method: updateDirection -->
        <div id="method-updatedirection" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">useVirtualScroll</span> updateDirection()
          </h4>
          <CodeBlock class="docs-code-block mb-4 font-mono text-xs" lang="ts" code="updateDirection(): void" />
          <div class="prose prose-sm max-w-none opacity-90">
            <p>Manually triggers the detection of the scroll direction (LTR or RTL). The component also performs this automatically on mount and whenever the <code>container</code> prop changes.</p>
          </div>
        </div>

        <!-- Method: getColumnWidth -->
        <div id="method-getcolumnwidth" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">useVirtualScroll</span> getColumnWidth()
          </h4>
          <CodeBlock class="docs-code-block mb-4 font-mono text-xs" lang="ts" code="getColumnWidth(index: number): number" />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Returns the currently calculated width for a specific column index, taking measurements and gaps into account.</p>
            <div class="overflow-x-auto">
              <table class="table table-xs w-full bg-base-200">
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
            <span class="badge badge-secondary">useVirtualScroll</span> getRowHeight()
          </h4>
          <CodeBlock class="docs-code-block mb-4 font-mono text-xs" lang="ts" code="getRowHeight(index: number): number" />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Returns the currently calculated height for a specific row index, taking measurements and gaps into account.</p>
            <div class="overflow-x-auto">
              <table class="table table-xs w-full bg-base-200">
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
            <span class="badge badge-secondary">useVirtualScroll</span> getRowOffset()
          </h4>
          <CodeBlock class="docs-code-block mb-4 font-mono text-xs" lang="ts" code="getRowOffset(index: number): number" />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Returns the virtual vertical offset (top) of a row in virtual units (VU).</p>
            <div class="overflow-x-auto">
              <table class="table table-xs w-full bg-base-200">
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
            <span class="badge badge-secondary">useVirtualScroll</span> getColumnOffset()
          </h4>
          <CodeBlock class="docs-code-block mb-4 font-mono text-xs" lang="ts" code="getColumnOffset(index: number): number" />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Returns the virtual horizontal offset (left) of a column in virtual units (VU).</p>
            <div class="overflow-x-auto">
              <table class="table table-xs w-full bg-base-200">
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
            <span class="badge badge-secondary">useVirtualScroll</span> getItemOffset()
          </h4>
          <CodeBlock class="docs-code-block mb-4 font-mono text-xs" lang="ts" code="getItemOffset(index: number): number" />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Returns the virtual offset of an item along the scroll axis in virtual units (VU).</p>
            <div class="overflow-x-auto">
              <table class="table table-xs w-full bg-base-200">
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
            <span class="badge badge-secondary">useVirtualScroll</span> getItemSize()
          </h4>
          <CodeBlock class="docs-code-block mb-4 font-mono text-xs" lang="ts" code="getItemSize(index: number): number" />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Returns the size of an item along the scroll axis in virtual units (VU).</p>
            <div class="overflow-x-auto">
              <table class="table table-xs w-full bg-base-200">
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
            <span class="badge badge-secondary">useVirtualScroll</span> getRowIndexAt()
          </h4>
          <CodeBlock class="docs-code-block mb-4 font-mono text-xs" lang="ts" code="getRowIndexAt(offset: number): number" />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Returns the row (or item) index at a specific vertical (or horizontal in horizontal mode) virtual offset (VU).</p>
            <div class="overflow-x-auto">
              <table class="table table-xs w-full bg-base-200">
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
            <span class="badge badge-secondary">useVirtualScroll</span> getColumnIndexAt()
          </h4>
          <CodeBlock class="docs-code-block mb-4 font-mono text-xs" lang="ts" code="getColumnIndexAt(offset: number): number" />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Returns the column index at a specific horizontal virtual offset (VU).</p>
            <div class="overflow-x-auto">
              <table class="table table-xs w-full bg-base-200">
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
            <span class="badge badge-secondary">useVirtualScroll</span> getItemAriaProps()
          </h4>
          <CodeBlock class="docs-code-block mb-4 font-mono text-xs" lang="ts" code="getItemAriaProps(index: number): Record<string, string | number | undefined>" />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Returns the ARIA attributes for an item at the given index. Includes <code>role</code>, <code>aria-setsize</code>, and <code>aria-posinset</code> (or <code>aria-rowindex</code> for grids).</p>
            <div class="overflow-x-auto">
              <table class="table table-xs w-full bg-base-200">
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
            <span class="badge badge-secondary">useVirtualScroll</span> getCellAriaProps()
          </h4>
          <CodeBlock class="docs-code-block mb-4 font-mono text-xs" lang="ts" code="getCellAriaProps(colIndex: number): Record<string, string | number | undefined>" />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Returns the ARIA attributes for a cell at the given column index. Only relevant for <code>direction="both"</code> or <code>role="grid"</code>. Includes <code>role="gridcell"</code> and <code>aria-colindex</code>.</p>
            <div class="overflow-x-auto">
              <table class="table table-xs w-full bg-base-200">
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
            <span class="badge badge-secondary">useVirtualScroll</span> stopProgrammaticScroll()
          </h4>
          <CodeBlock class="docs-code-block mb-4 font-mono text-xs" lang="ts" code="stopProgrammaticScroll(): void" />
          <div class="prose prose-sm max-w-none opacity-90">
            <p>Immediately halts any active smooth scroll animation and clears pending scroll requests.</p>
          </div>
        </div>
        <!-- Method: setActiveIndex -->
        <div id="method-setactiveindex" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">useVirtualScroll</span> setActiveIndex()
          </h4>
          <CodeBlock
            class="docs-code-block mb-4 font-mono text-xs"
            lang="ts"
            code="setActiveIndex(index: number | null): void"
          />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>
              Sets the item keyboard navigation tracks as active without scrolling it into view, so a click or an
              external selection can be synced in. Pass <code>null</code> (or a negative index) to clear the selection;
              an index past the end clamps to the last item. The active item is exposed through <code>activeIndex</code>
              and the <code>isActive</code> item slot prop.
            </p>
            <div class="overflow-x-auto">
              <table class="table table-xs w-full bg-base-200">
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
            <span class="badge badge-secondary">useVirtualScroll</span> handleItemActivate()
          </h4>
          <CodeBlock
            class="docs-code-block mb-4 font-mono text-xs"
            lang="ts"
            code="handleItemActivate(index: number): void"
          />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>
              Marks an item as the active one and emits <code>itemActivate</code> with the index and the item - wire it
              to a click handler in the item slot. No-op in the viewport activation model, where nothing is ever
              activated (see <a href="#keyboard-navigation" class="link link-secondary">Keyboard Navigation</a>).
            </p>
            <div class="overflow-x-auto">
              <table class="table table-xs w-full bg-base-200">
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
            <span class="badge badge-secondary">useVirtualScroll</span> handleScrollCorrection()
          </h4>
          <CodeBlock
            class="docs-code-block mb-4 font-mono text-xs"
            lang="ts"
            code="handleScrollCorrection(addedX: number, addedY: number): void"
          />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Applies the delta accumulated by measurement changes above the viewport, keeping the visible content stable when item sizes settle.</p>
            <div class="overflow-x-auto">
              <table class="table table-xs w-full bg-base-200">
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
            <span class="badge badge-secondary">useVirtualScrollSizes</span> getItemBaseSize()
          </h4>
          <CodeBlock
            class="docs-code-block mb-4 font-mono text-xs"
            lang="ts"
            code="getItemBaseSize(item: T, index: number): number"
          />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Returns the configured base size for an item (itemSize function result or the default size) used before measurement.</p>
            <div class="overflow-x-auto">
              <table class="table table-xs w-full bg-base-200">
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
            <span class="badge badge-secondary">useVirtualScrollSizes</span> getSizeAt()
          </h4>
          <CodeBlock
            class="docs-code-block mb-4 font-mono text-xs"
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
              <table class="table table-xs w-full bg-base-200">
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
            <span class="badge badge-secondary">useVirtualScrollSizes</span> initializeSizes()
          </h4>
          <CodeBlock
            class="docs-code-block mb-4 font-mono text-xs"
            lang="ts"
            code="initializeSizes(): void"
          />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Rebuilds the size trees from the configured sizes and clears all measurement flags.</p>
          </div>
        </div>
        <div id="method-handlepointerdown" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">useVirtualScrollInertia</span> handlePointerDown()
          </h4>
          <CodeBlock
            class="docs-code-block mb-4 font-mono text-xs"
            lang="ts"
            code="handlePointerDown(event: PointerEvent): void"
          />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Starts scaled drag/inertia handling on pointer down.</p>
            <div class="overflow-x-auto">
              <table class="table table-xs w-full bg-base-200">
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
            <span class="badge badge-secondary">useVirtualScrollInertia</span> handlePointerMove()
          </h4>
          <CodeBlock
            class="docs-code-block mb-4 font-mono text-xs"
            lang="ts"
            code="handlePointerMove(event: PointerEvent): void"
          />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Tracks pointer movement while dragging (used by scaled touch/wheel inertia).</p>
            <div class="overflow-x-auto">
              <table class="table table-xs w-full bg-base-200">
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
            <span class="badge badge-secondary">useVirtualScrollInertia</span> handlePointerUp()
          </h4>
          <CodeBlock
            class="docs-code-block mb-4 font-mono text-xs"
            lang="ts"
            code="handlePointerUp(event: PointerEvent): void"
          />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Ends a drag sequence and launches inertia when needed.</p>
            <div class="overflow-x-auto">
              <table class="table table-xs w-full bg-base-200">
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
            <span class="badge badge-secondary">useVirtualScrollInertia</span> handleWheel()
          </h4>
          <CodeBlock
            class="docs-code-block mb-4 font-mono text-xs"
            lang="ts"
            code="handleWheel(event: WheelEvent): void"
          />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Handles wheel input when coordinate scaling is active so 1:1 movement is preserved.</p>
            <div class="overflow-x-auto">
              <table class="table table-xs w-full bg-base-200">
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
            <span class="badge badge-secondary">useVirtualScrollInertia</span> stopInertia()
          </h4>
          <CodeBlock
            class="docs-code-block mb-4 font-mono text-xs"
            lang="ts"
            code="stopInertia(): void"
          />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Immediately halts any running inertia animation.</p>
          </div>
        </div>
        <div id="method-handlekeydown" class="docs-method-card">
          <h4 class="docs-method-title">
            <span class="badge badge-secondary">useVirtualScrollKeyboard</span> handleKeyDown()
          </h4>
          <CodeBlock
            class="docs-code-block mb-4 font-mono text-xs"
            lang="ts"
            code="handleKeyDown(event: KeyboardEvent): void"
          />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Implements keyboard navigation (arrows, Home/End, PageUp/PageDown) with alignment support.</p>
            <div class="overflow-x-auto">
              <table class="table table-xs w-full bg-base-200">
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
            <span class="badge badge-secondary">useVirtualScrollObservers</span> setItemRef()
          </h4>
          <CodeBlock
            class="docs-code-block mb-4 font-mono text-xs"
            lang="ts"
            code="setItemRef(el: unknown, index: number): void"
          />
          <div class="prose prose-sm max-w-none opacity-90 space-y-4">
            <p>Callback ref used by rendered items: registers/unregisters elements for dynamic measurement.</p>
            <div class="overflow-x-auto">
              <table class="table table-xs w-full bg-base-200">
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
          Engine Internals
        </a>
      </h2>
      <div class="prose prose-sm @4xl:prose-md max-w-none text-base-content/90 mb-8">
        <p>
          The exports below are the engine layer the components are built on. They are imported from
          <code>@pdanpdan/virtual-scroll-vue/internal</code> - not from the package root - and carry
          <strong>no compatibility guarantee</strong>: shapes and signatures may change in any release,
          including a patch.
        </p>
      </div>
      <div class="grid grid-cols-1 @4xl:grid-cols-2 gap-6">
        <div class="docs-card docs-card--utility text-base-content/80">
          <h4 class="font-bold text-accent mb-2 flex items-center gap-2">
            Type Guards
          </h4>
          <div class="space-y-1 text-xs @4xl:text-sm opacity-80">
            <p><code>isElement(val?)</code>: Checks if a value is a standard <code>HTMLElement</code> (explicitly excluding <code>window</code>). Optional.</p>
            <p><code>isWindow(val?)</code>: Checks for global <code>window</code> object. Optional.</p>
            <p><code>isBody(val?)</code>: Checks for <code>document.body</code>. Optional.</p>
            <p><code>isWindowLike(val?)</code>: Matches <code>window</code> or <code>body</code>. Optional.</p>
            <p><code>isScrollableElement(val?)</code>: Checks if a value is an <code>HTMLElement</code> that exposes native scroll properties like <code>scrollLeft</code>. Optional.</p>
            <p><code>isScrollToIndexOptions(val)</code>: Type guard for <code>ScrollToIndexOptions</code> object.</p>
          </div>
        </div>
        <div class="docs-card docs-card--utility text-base-content/80">
          <h4 class="font-bold text-accent mb-2">getPaddingX / getPaddingY</h4>
          <p class="text-[10px] opacity-60 mb-2"><code>(p?: number | { x?: number; y?: number } | null, direction?: ScrollDirection): number</code></p>
          <p class="text-xs @4xl:text-sm opacity-80">Resolves a scroll-padding value for the target axis: a number applies along the scroll axis, an object supplies per-axis <code>x</code>/<code>y</code>.</p>
        </div>
        <div class="docs-card docs-card--utility text-base-content/80">
          <h4 class="font-bold text-accent mb-2">Coordinate Mapping</h4>
          <div class="space-y-1 text-xs @4xl:text-sm opacity-80 mb-2">
            <p><code>displayToVirtual(displayPos, hostOffset, scale)</code>: Maps display pixels (DU) to virtual content position (VU).</p>
            <p><code>virtualToDisplay(virtualPos, hostOffset, scale)</code>: Maps virtual content position (VU) to display pixels (DU).</p>
          </div>
          <h4 class="font-bold text-accent mb-2">isItemVisible</h4>
          <p class="text-[10px] opacity-60 mb-2"><code>(itemPos, itemSize, scrollPos, viewSize, stickyStart?, stickyEnd?): boolean</code></p>
          <p class="text-xs @4xl:text-sm opacity-80">Highly accurate visibility check (VU) used for auto-alignment and rendering ranges.</p>
        </div>
        <div class="docs-card docs-card--utility text-base-content/80">
          <h4 class="font-bold text-accent mb-2">Default Values & Constants</h4>
          <div class="space-y-2">
            <div class="flex items-center justify-between text-xs @4xl:text-sm">
              <code class="text-primary">DEFAULT_ITEM_SIZE</code>
              <code class="opacity-60">{{ DEFAULT_ITEM_SIZE }}px</code>
            </div>
            <div class="flex items-center justify-between text-xs @4xl:text-sm">
              <code class="text-primary">DEFAULT_COLUMN_WIDTH</code>
              <code class="opacity-60">{{ DEFAULT_COLUMN_WIDTH }}px</code>
            </div>
            <div class="flex items-center justify-between text-xs @4xl:text-sm">
              <code class="text-primary">DEFAULT_BUFFER</code>
              <code class="opacity-60">{{ DEFAULT_BUFFER }} items</code>
            </div>
            <div class="flex items-center justify-between text-xs @4xl:text-sm">
              <code class="text-primary">DEFAULT_MASONRY_TARGET_COLUMN_WIDTH</code>
              <code class="opacity-60">{{ DEFAULT_MASONRY_TARGET_COLUMN_WIDTH }}px</code>
            </div>
            <div class="flex items-center justify-between text-xs @4xl:text-sm">
              <code class="text-primary">DEFAULT_MASONRY_MIN_COLUMNS</code>
              <code class="opacity-60">{{ DEFAULT_MASONRY_MIN_COLUMNS }}</code>
            </div>
            <div class="flex items-center justify-between text-xs @4xl:text-sm">
              <code class="text-primary">DEFAULT_MASONRY_MAX_COLUMNS</code>
              <code class="opacity-60">{{ DEFAULT_MASONRY_MAX_COLUMNS }}</code>
            </div>
            <div class="flex items-center justify-between text-xs @4xl:text-sm">
              <code class="text-primary">DEFAULT_MASONRY_GAP</code>
              <code class="opacity-60">{{ DEFAULT_MASONRY_GAP }}px</code>
            </div>
            <div class="flex items-center justify-between text-xs @4xl:text-sm">
              <code class="text-primary">DEFAULT_MASONRY_SEGMENT_SIZE</code>
              <code class="opacity-60">{{ DEFAULT_MASONRY_SEGMENT_SIZE }} items</code>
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
          <p class="text-[10px] opacity-60 mt-4 italic">
            Values applied when props are omitted or dynamic estimates are needed. <code>BROWSER_MAX_SIZE</code> defines the scaling threshold.
            <code>EMPTY_SCROLL_DETAILS</code> is a zeroed <a href="#scroll-details" class="link link-primary">ScrollDetails</a> object for placeholder state - spread it
            (<code>{ ...EMPTY_SCROLL_DETAILS }</code>) and override the fields you have.
          </p>
        </div>
      </div>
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
          <a href="#masonry" class="link link-primary">VirtualScrollMasonry</a> has no box to measure on the server, so it takes <code>ssrWidth</code> and <code>ssrCount</code>: the grid is laid out from that width and the first cards are mounted. The first client render repeats the same layout; after mount the real width is measured and the cards re-flow if it differs.
        </p>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* Hash-jumped sections stay clear of the sticky header bars (mobile) and the
   sticky "On this page" popup (desktop). */
[id] {
  scroll-margin-top: 7.5rem;
}
</style>
