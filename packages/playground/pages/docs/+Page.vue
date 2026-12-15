<script setup lang="ts">
import CodeBlock from '#/components/CodeBlock.vue';
import DocsPageHeader from '#/components/DocsPageHeader.vue';
import { useDocsContext } from '#/lib/docs-context';

const { docs, docsAnchorHref, docsFramework, frameworkRows, wedgeLinks } = useDocsContext();
</script>

<template>
  <DocsPageHeader
    title="Documentation"
    description="One shared engine, with Vue, React, Solid, Svelte, Angular and vanilla TypeScript entry points."
  >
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
              <p class="docs-feature-card-description">Rows re-measure automatically when their content changes.</p>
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
          Install the package for the framework selected at the top of the page, or
          <code>@pdanpdan/virtual-scroll-core</code> for vanilla TypeScript. The same selection drives every example,
          component surface and headless API below.
        </p>
      </div>
      <CodeBlock
        class="docs-code-block"
        lang="bash"
        :code="docs.install"
        plain
      />
      <div class="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs @4xl:text-sm">
        <span class="font-semibold opacity-60">Hard cases:</span>
        <a
          v-for="link in wedgeLinks"
          :key="link.href"
          :href="link.href"
          class="link link-primary font-semibold"
        >{{ link.label }}</a>
      </div>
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
          The engine, types and extensions live in <code>@pdanpdan/virtual-scroll-core</code>. Use it directly from
          vanilla TypeScript, or let an adapter wrap it with the framework's own component and state primitive so
          props, measured sizes, coordinate scaling and extensions behave the same.
        </p>
      </div>
      <div class="docs-table-container my-4 text-base-content/80">
        <table class="docs-table">
          <thead>
            <tr>
              <th>Framework</th>
              <th>Package</th>
              <th>Peer dependency</th>
              <th>Stylesheet</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="framework in frameworkRows"
              :key="framework.id"
              :class="framework.id === docsFramework ? 'bg-base-200 font-semibold' : ''"
            >
              <td>{{ framework.label }}</td>
              <td><code>{{ framework.packageName }}</code></td>
              <td>{{ framework.peer }}</td>
              <td>{{ framework.stylesheet ? 'required' : 'none required' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <h3 id="first-example" class="docs-prop-header text-primary">
        <a href="#first-example" :aria-label="`Link to ${ docs.label } first example section`">
          First Example ({{ docs.label }})
        </a>
      </h3>
      <CodeBlock
        class="docs-code-block"
        :lang="docs.quickStart.lang"
        :code="docs.quickStart.code"
        plain
      />
      <div class="prose prose-sm @4xl:prose-md max-w-none mt-4">
        <p>
          Every adapter exposes the same engine features: lists and grids, the table component with flow mode and
          column pinning, masonry, keyboard navigation, extensions, the table/masonry virtual scrollbars, and a
          standalone scrollbar component. Table and masonry are separate components in each package; the list
          component uses the rendering surface documented under
          <a :href="docsAnchorHref('slots')" class="link link-primary font-semibold">Rendering Surfaces</a>.
        </p>
      </div>
    </section>

    <!-- 4. Usage Modes -->
    <section id="usage-modes">
      <h2 class="docs-section-header">
        <a href="#usage-modes" :aria-label="`Link to ${ docs.label } Usage Modes section`">
          {{ docs.label }} Usage Modes
        </a>
      </h2>
      <p class="text-sm opacity-70 mb-4">
        Adapters expose a compiled component plus a headless API (hook, signal, store or engine). Vue additionally
        ships raw <code>.vue</code> SFCs and a UMD bundle; the other adapters expose a <code>/source</code> TypeScript
        entry. The cards below follow the selected framework.
      </p>
      <div class="docs-usage-grid">
        <div
          v-for="card in docs.usage"
          :key="card.title"
          class="docs-usage-card"
          :class="`docs-usage-card--${ card.tone }`"
        >
          <div class="docs-usage-card-body">
            <h3 class="docs-usage-card-title" :class="`docs-usage-card-title--${ card.tone }`">{{ card.title }}</h3>
            <p class="docs-usage-card-description" v-html="card.description" />
            <template v-if="card.links">
              <div class="flex-1 overflow-auto mt-2">
                <ul class="grid grid-cols-1 @3xl:grid-cols-2 gap-x-4 gap-y-1 text-sm @4xl:text-base">
                  <li v-for="link in card.links" :key="link.href">
                    <a
                      :href="link.href"
                      :target="link.external ? '_blank' : undefined"
                      :data-vike="link.external ? 'false' : undefined"
                      class="link"
                      :class="link.label === 'Main Index' ? 'link-primary font-bold' : ''"
                    >{{ link.label }}</a>
                  </li>
                </ul>
              </div>
            </template>
            <template v-else>
              <CodeBlock
                v-if="card.code"
                class="docs-code-block"
                :lang="card.lang"
                :code="card.code"
                plain
              />
              <p v-if="card.code" />
              <ul v-if="card.bullets.length > 0" class="list-disc ps-5 text-xs @4xl:text-sm space-y-1 opacity-80">
                <li v-for="bullet in card.bullets" :key="bullet" v-html="bullet" />
              </ul>
            </template>
          </div>
        </div>
      </div>
    </section>
  </DocsPageHeader>
</template>

<style scoped>
/* Hash-jumped sections stay clear of the sticky header bars (mobile) and the
   sticky "On this page" popup plus framework selector (desktop). */
[id] {
  scroll-margin-top: 6.5rem;
}

@media (width >= 64rem) {
  [id] {
    scroll-margin-top: 6rem;
  }
}
</style>
