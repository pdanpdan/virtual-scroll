<script setup lang="ts">
import AppLink from '#/components/AppLink.vue';
import AppLogo from '#/components/AppLogo.vue';
import ExampleCard from '#/components/ExampleCard.vue';
import HomeShowcase from '#/components/HomeShowcase.vue';
import { OURS_VERSION, SIZES } from '#/lib/compare-sizes';
import { normalizeHref } from '#/lib/url';

const compareHref = normalizeHref('/compare');
const licenseHref = 'https://github.com/pdanpdan/virtual-scroll/blob/main/LICENSE';
const heroStats = {
  version: OURS_VERSION,
  gzip: SIZES.oursFull.gz.toFixed(1),
};
</script>

<template>
  <div class="app-header-card">
    <div class="app-header-body">
      <AppLogo class="shrink-0 size-24 hidden @4xl:block drop-shadow-lg" />
      <div>
        <h1 class="text-primary">Virtual Scroll</h1>
        <p class="text-base @4xl:text-xl opacity-60 font-medium mt-1">
          One framework-agnostic TypeScript engine for virtual lists, grids, real HTML tables and masonry,
          with adapters for Vue 3, React, Solid, Svelte and Angular.
        </p>
        <div class="mt-3 flex flex-wrap gap-2 text-xs font-bold">
          <span class="badge badge-primary">Zero-dependency core</span>
          <span class="badge badge-secondary">TypeScript</span>
          <span class="badge badge-outline">Vue 3 · React · Solid · Svelte · Angular</span>
          <a :href="compareHref" class="badge badge-outline">v{{ heroStats.version }}</a>
          <a :href="compareHref" class="badge badge-outline" title="Vue adapter entry, measured on the comparison page">{{ heroStats.gzip }} kB gzip</a>
          <a :href="licenseHref" class="badge badge-outline">MIT</a>
        </div>
      </div>
    </div>
  </div>

  <section class="mb-8" aria-label="Compared with TanStack Virtual">
    <div class="card bg-base-300 border-2 border-secondary/30">
      <div class="card-body p-4 @4xl:p-5">
        <div class="flex flex-col @3xl:flex-row @3xl:items-start @3xl:justify-between gap-2 mb-3">
          <div>
            <h2 class="text-lg @4xl:text-xl font-black text-secondary">Compared with TanStack Virtual</h2>
            <p class="text-sm opacity-70 mt-1 max-w-4xl">
              TanStack Virtual is a native-scroll virtualizer for multiple frameworks. Here is what this library adds on top of the same native-scroll container model:
            </p>
          </div>
          <div class="flex flex-wrap gap-x-3 gap-y-1 text-xs font-bold shrink-0">
            <a :href="compareHref" class="link link-primary">Full comparison</a>
            <a :href="normalizeHref('/migrate/from-tanstack-virtual')" class="link link-primary">Migration guide</a>
          </div>
        </div>
        <div class="grid grid-cols-1 @3xl:grid-cols-3 gap-3">
          <div class="rounded-box border border-base-content/10 bg-base-200 p-3">
            <h3 class="font-bold text-sm">No 10M px ceiling</h3>
            <p class="text-xs opacity-70 mt-1">
              Coordinate scaling on element containers supports content past the browser's ~10M px scroll limit.
            </p>
          </div>
          <div class="rounded-box border border-base-content/10 bg-base-200 p-3">
            <h3 class="font-bold text-sm">Virtual scrollbars</h3>
            <p class="text-xs opacity-70 mt-1">
              Overlay scrollbars avoid native thumb-drag throttling on huge lists, and can be styled with CSS variables or replaced with your own markup.
            </p>
          </div>
          <div class="rounded-box border border-base-content/10 bg-base-200 p-3">
            <h3 class="font-bold text-sm">Built-in layouts</h3>
            <p class="text-xs opacity-70 mt-1">
              Flow-mode <code>&lt;table&gt;</code> rows, sticky headers that push, prepend scroll restoration and single-container masonry are part of the library.
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>

  <HomeShowcase />

  <section class="mb-12" aria-label="Beyond a flat list">
    <h2 class="text-xl @4xl:text-2xl font-black text-secondary mb-1">Beyond a flat list</h2>
    <p class="text-sm opacity-70 mb-4 max-w-3xl">
      Most virtualizers handle a flat list. These cases work through the same engine and API:
    </p>
    <div class="grid grid-cols-1 @2xl:grid-cols-2 @5xl:grid-cols-3 gap-4">
      <a :href="normalizeHref('/essential-flow-table')" class="card bg-base-300 border border-base-content/10 hover:border-primary transition-colors">
        <div class="card-body p-4">
          <h3 class="card-title text-base">Real HTML tables</h3>
          <p class="text-sm opacity-70">
            Virtualized rows stay in real table flow between spacer rows, with measured heights, auto-sized
            columns and a sticky header.
          </p>
          <span class="link link-primary text-xs font-bold mt-auto">Open Flow Table demo</span>
        </div>
      </a>
      <a :href="normalizeHref('/feature-scroll-restoration')" class="card bg-base-300 border border-base-content/10 hover:border-primary transition-colors">
        <div class="card-body p-4">
          <h3 class="card-title text-base">Chat history prepends</h3>
          <p class="text-sm opacity-70">
            Older messages load at the top without the viewport jumping; the visible row stays pinned.
          </p>
          <span class="link link-primary text-xs font-bold mt-auto">Open Scroll Restoration demo</span>
        </div>
      </a>
      <a :href="normalizeHref('/essential-masonry')" class="card bg-base-300 border border-base-content/10 hover:border-primary transition-colors">
        <div class="card-body p-4">
          <h3 class="card-title text-base">Masonry, grids and spreadsheets</h3>
          <p class="text-sm opacity-70">
            Lists, two-axis grids, real tables and single-container masonry all share one engine and API.
          </p>
          <span class="link link-primary text-xs font-bold mt-auto">Open Masonry demo</span>
        </div>
      </a>
      <a :href="normalizeHref('/feature-independent-scrollbars')" class="card bg-base-300 border border-base-content/10 hover:border-primary transition-colors">
        <div class="card-body p-4">
          <h3 class="card-title text-base">Custom and independent scrollbars</h3>
          <p class="text-sm opacity-70">
            Built-in virtual scrollbars, or standalone bars that drive any scrollable element you own.
          </p>
          <span class="link link-primary text-xs font-bold mt-auto">Open Scrollbar demo</span>
        </div>
      </a>
      <div class="card bg-base-300 border border-base-content/10">
        <div class="card-body p-4">
          <h3 class="card-title text-base">Recipes at scale</h3>
          <p class="text-sm opacity-70">
            200k-line log viewer, side-by-side diff and search-highlighted virtual list - all mounted
            around the viewport.
          </p>
          <div class="mt-auto flex flex-wrap gap-x-3 gap-y-1 text-xs font-bold">
            <a :href="normalizeHref('/pattern-log-viewer')" class="link link-primary">Log viewer</a>
            <a :href="normalizeHref('/pattern-diff')" class="link link-primary">Diff</a>
            <a :href="normalizeHref('/pattern-search')" class="link link-primary">Search</a>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="mb-12" aria-label="Why choose Virtual Scroll">
    <div class="grid grid-cols-1 @4xl:grid-cols-2 gap-4">
      <div class="card bg-base-300 border border-base-content/10">
        <div class="card-body p-5">
          <h2 class="card-title text-lg">Using Vue 3?</h2>
          <p class="text-sm opacity-70">
            Compare the Vue adapter against vue-virtual-scroller, @tanstack/vue-virtual and five other
            libraries on features and bundle size, then check the migration guides for API mappings.
          </p>
          <div class="card-actions mt-2">
            <a :href="normalizeHref('/compare')" class="btn btn-secondary btn-sm">See the comparison</a>
            <a :href="normalizeHref('/migrate')" class="btn btn-ghost btn-sm">Migration guides</a>
          </div>
        </div>
      </div>
      <div class="card bg-base-300 border border-base-content/10">
        <div class="card-body p-5">
          <h2 class="card-title text-lg">Using another framework or plain TypeScript?</h2>
          <p class="text-sm opacity-70">
            The core owns measurement, coordinate scaling, scroll restoration and render state. Thin adapters
            for React, Solid, Svelte, Angular and vanilla TypeScript use the same prop names, so teams can move
            between frameworks without changing component APIs.
          </p>
          <div class="card-actions mt-2">
            <a :href="normalizeHref('/docs#frameworks')" class="btn btn-secondary btn-sm">Adapter quick starts</a>
          </div>
        </div>
      </div>
    </div>
  </section>

  <div class="grid grid-cols-1 @2xl:grid-cols-2 @7xl:grid-cols-4 gap-6 spacing-y-8">
    <div class="card bg-base-300 shadow-strong border-2 border-accent/30 col-span-full group">
      <div class="card-body p-4 @4xl:p-8 relative">
        <figure class="absolute top-0 end-0 p-8 opacity-5 transition-transform group-hover:scale-110 group-hover:rotate-12 pointer-events-none">
          <AppLogo class="size-32" />
        </figure>
        <h2 class="card-title text-accent text-2xl @4xl:text-3xl mb-4">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke-width="2"
            stroke="currentColor"
            class="size-8"
          ><path stroke-linecap="round" stroke-linejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.967 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.967 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.967 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" /></svg>
          Documentation
        </h2>
        <p class="text-base @4xl:text-lg opacity-80 max-w-4xl">
          The shared engine and the Vue, React, Solid, Svelte and Angular adapters, with props, slots, composables and types.
        </p>
        <div class="card-actions mt-8">
          <AppLink v-slot="{ href }" href="/docs">
            <a
              :href
              class="btn btn-accent btn-md @4xl:btn-lg px-10 shadow-lg shadow-accent/20 font-black small-caps tracking-widest"
            >
              Open Documentation
            </a>
          </AppLink>
        </div>
      </div>
    </div>
    <div class="card bg-base-300 shadow-strong border-2 border-primary/30 col-span-full group">
      <div class="card-body p-4 @4xl:p-8 relative">
        <figure class="absolute top-0 end-0 p-8 opacity-5 transition-transform group-hover:scale-110 group-hover:rotate-12 pointer-events-none">
          <AppLogo class="size-32" />
        </figure>
        <h2 class="card-title text-primary text-2xl @4xl:text-3xl mb-4">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke-width="2"
            stroke="currentColor"
            class="size-8"
          ><path stroke-linecap="round" stroke-linejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75" /></svg>
          Configurator / Code Generator
        </h2>
        <p class="text-base @4xl:text-lg opacity-80 max-w-4xl">
          Select the features you need and generate code for your application.
        </p>
        <div class="card-actions mt-8">
          <AppLink v-slot="{ href }" href="/configurator">
            <a
              :href
              class="btn btn-primary btn-md @4xl:btn-lg px-10 shadow-lg shadow-primary/20 font-black small-caps tracking-widest"
            >
              Configure Code
            </a>
          </AppLink>
        </div>
      </div>
    </div>

    <div class="card bg-base-300 shadow-strong border-2 border-secondary/30 col-span-full group">
      <div class="card-body p-4 @4xl:p-8 relative">
        <figure class="absolute top-0 end-0 p-8 opacity-5 transition-transform group-hover:scale-110 group-hover:rotate-12 pointer-events-none">
          <AppLogo class="size-32" />
        </figure>
        <h2 class="card-title text-secondary text-2xl @4xl:text-3xl mb-4">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke-width="2"
            stroke="currentColor"
            class="size-8"
          ><path stroke-linecap="round" stroke-linejoin="round" d="M12 3v17.25m0 0c-1.472 0-2.882.265-4.185.75M12 20.25c1.472 0 2.882.265 4.185.75M18.75 4.97A48.416 48.416 0 0 0 12 4.5c-2.291 0-4.545.16-6.75.47m13.5 0c1.01.143 2.01.317 3 .52m-3-.52 2.62 10.726c.122.499-.106 1.028-.589 1.202a5.988 5.988 0 0 1-2.031.352 5.988 5.988 0 0 1-2.031-.352c-.483-.174-.711-.703-.59-1.202L18.75 4.971Zm-16.5.52c.99-.203 1.99-.377 3-.52m0 0 2.62 10.726c.122.499-.106 1.028-.589 1.202a5.989 5.989 0 0 1-2.031.352 5.989 5.989 0 0 1-2.031-.352c-.483-.174-.711-.703-.59-1.202L5.25 4.971Z" /></svg>
          Comparison with Alternatives
        </h2>
        <p class="text-base @4xl:text-lg opacity-80 max-w-4xl">
          Feature matrix, bundle sizes and the framework packages, with the Vue adapter compared against other Vue 3 libraries.
        </p>
        <div class="card-actions mt-8">
          <AppLink v-slot="{ href }" href="/compare">
            <a
              :href
              class="btn btn-secondary btn-md @4xl:btn-lg px-10 shadow-lg shadow-secondary/20 font-black small-caps tracking-widest"
            >
              View Comparison
            </a>
          </AppLink>
        </div>
      </div>
    </div>

    <div class="divider col-span-full font-black small-caps text-sm tracking-widest opacity-80">
      Essentials
    </div>

    <ExampleCard
      type="Essential"
      title="Vertical Fixed"
      description="Rows of one height; only the visible ones are rendered."
      href="/essential-vertical-fixed"
      group="1"
    />

    <ExampleCard
      type="Essential"
      title="Vertical Dynamic"
      description="Variable row heights, measured with ResizeObserver."
      href="/essential-vertical-dynamic"
      group="1"
    />

    <ExampleCard
      type="Essential"
      title="Vertical Fixed Body"
      description="The browser window as the scroll container, with fixed rows."
      href="/essential-vertical-fixed-body"
      group="2"
    />

    <ExampleCard
      type="Essential"
      title="Vertical Dynamic Body"
      description="Native window scrolling with variable item heights."
      href="/essential-vertical-dynamic-body"
      group="2"
    />

    <ExampleCard
      type="Essential"
      title="Horizontal Fixed"
      description="A horizontal strip of fixed-width items."
      href="/essential-horizontal-fixed"
      group="3"
    />

    <ExampleCard
      type="Essential"
      title="Horizontal Dynamic"
      description="Horizontal scrolling with variable, measured item widths."
      href="/essential-horizontal-dynamic"
      group="3"
    />

    <ExampleCard
      type="Essential"
      title="Grid Fixed"
      description="Rows and columns virtualized at once, with fixed sizes."
      href="/essential-grid-fixed"
      group="4"
    />

    <ExampleCard
      type="Essential"
      title="Grid Dynamic"
      description="Rows and columns virtualized at once, with column widths from a function."
      href="/essential-grid-dynamic"
      group="4"
    />
    <ExampleCard
      type="Essential"
      title="Flow Table"
      description="Virtualized rows in a real flow table with dynamic heights and column-width modes."
      href="/essential-flow-table"
      group="5"
    />

    <ExampleCard
      type="Essential"
      title="Masonry Grid"
      description="Masonry columns in one scroll container, from the model's heights or from the DOM."
      href="/essential-masonry"
      group="6"
    />

    <div class="divider col-span-full font-black small-caps text-sm tracking-widest opacity-80">
      Features
    </div>

    <ExampleCard
      type="Feature"
      title="Infinite Scroll"
      description="Loads the next page as you approach the end, with a loading row."
      href="/feature-infinite-scroll"
      group="1"
    />

    <ExampleCard
      type="Feature"
      title="Scroll Restoration"
      description="Keeps the view in place when items are prepended."
      href="/feature-scroll-restoration"
      group="2"
    />

    <ExampleCard
      type="Feature"
      title="Sticky Sections"
      description="Section headers that stick and get pushed out by the next one."
      href="/feature-sticky-sections"
      group="3"
    />

    <ExampleCard
      type="Feature"
      title="SSR Support"
      description="Pre-renders a range on the server and scrolls to it on the client."
      href="/feature-ssr"
      group="4"
      rel="external"
    />

    <ExampleCard
      type="Feature"
      title="Custom Scrollbar"
      description="Virtual scrollbars you can style, or replace with your own markup."
      href="/feature-custom-scrollbar"
      group="5"
    />

    <ExampleCard
      type="Feature"
      title="Independent Scrollbars"
      description="Use VirtualScrollbar components standalone to control any scrollable element."
      href="/feature-independent-scrollbars"
      group="6"
    />

    <ExampleCard
      type="Feature"
      title="Scroll Snapping"
      description="Automatically align to the nearest item after scrolling stops."
      href="/feature-scroll-snap"
      group="7"
    />

    <div class="divider col-span-full font-black small-caps text-sm tracking-widest opacity-80">
      Patterns & Recipes
    </div>

    <ExampleCard
      type="Pattern"
      title="Chat Interface"
      description="Chat with dynamic heights, an initial scroll to bottom, and history restoration when older messages are prepended."
      href="/pattern-chat"
      group="1"
    />

    <ExampleCard
      type="Pattern"
      title="Blog Posts"
      description="Blog feed with dynamic heights and on-demand post loading."
      href="/pattern-blog"
      group="2"
    />

    <ExampleCard
      type="Pattern"
      title="Async Content"
      description="Virtualized feed whose rows fetch simulated content on demand, with a shared cache and auto-measured heights."
      href="/pattern-async-content"
      group="3"
    />

    <ExampleCard
      type="Pattern"
      title="Live Streaming"
      description="A simulated market feed that mutates only the visible window of 5,000 virtualized symbols."
      href="/pattern-streaming"
      group="4"
    />

    <ExampleCard
      type="Pattern"
      title="Table"
      description="Virtualized rows in real table markup."
      href="/pattern-table"
      group="5"
    />

    <ExampleCard
      type="Pattern"
      title="Spreadsheet"
      description="Excel-like bidirectional grid with sticky row and column headers and resizable cells."
      href="/pattern-spreadsheet"
      group="6"
    />

    <ExampleCard
      type="Pattern"
      title="Data Browser"
      description="Grouped directory with sticky section headers, instant search and jump-to navigation."
      href="/pattern-data-browser"
      group="7"
    />

    <ExampleCard
      type="Pattern"
      title="Code Viewer"
      description="Browse and search the real simdutf source file used in the code diff example."
      href="/pattern-code-viewer"
      group="1"
    />

    <ExampleCard
      type="Pattern"
      title="Log Viewer"
      description="Filter and search 200,000 lazy generated log lines with virtualization."
      href="/pattern-log-viewer"
      group="2"
    />

    <ExampleCard
      type="Pattern"
      title="Side-by-Side Code Diff"
      description="Synced side-by-side virtualized diff of two code versions with search and highlighted changes."
      href="/pattern-diff"
      group="3"
    />

    <ExampleCard
      type="Pattern"
      title="Search & Highlight"
      description="Data-layer search over virtualized content with the CSS Custom Highlight API (Ctrl+K)."
      href="/pattern-search"
      group="4"
    />

    <ExampleCard
      type="Pattern"
      title="Collapsible Tree"
      description="Expand and collapse nodes in a long hierarchical list."
      href="/pattern-tree"
      group="5"
    />

    <ExampleCard
      type="Pattern"
      title="Draggable List"
      description="Reorder rows with native drag and drop."
      href="/pattern-draggable"
      group="6"
    />

    <ExampleCard
      type="Pattern"
      title="Photo Gallery"
      description="Virtualized photo grid whose placeholders hold each image's space until it loads."
      href="/pattern-gallery"
      group="7"
    />

    <ExampleCard
      type="Pattern"
      title="Masonry Gallery"
      description="Remote images in a single masonry container with reserved aspect-ratio heights and bounded prefetch."
      href="/pattern-masonry-gallery"
      group="1"
    />

    <ExampleCard
      type="Pattern"
      title="Layout Switcher"
      description="One dataset shown as a virtualized list, grid or data table - only the virtualization unit changes."
      href="/pattern-layout-switcher"
      group="2"
    />
  </div>
</template>
