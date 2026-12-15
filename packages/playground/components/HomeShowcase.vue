<script setup lang="ts">
import { VirtualScroll, VirtualScrollMasonry, VirtualScrollTable } from '@pdanpdan/virtual-scroll-vue';
import { ref } from 'vue';

import CodeBlock from '#/components/CodeBlock.vue';
import FrameworkTabs from '#/components/FrameworkTabs.vue';
import { WORKSPACE_FRAMEWORK_TABS } from '#/lib/framework-selection';
import { normalizeHref } from '#/lib/url';

type DemoMode = 'list' | 'grid' | 'table' | 'masonry';

interface MasonryCard {
  id: number;
  hue: number;
  lines: number;
}

const DEMO_MODES: { id: DemoMode; label: string; }[] = [
  { id: 'list', label: 'List' },
  { id: 'grid', label: 'Grid' },
  { id: 'table', label: 'Table' },
  { id: 'masonry', label: 'Masonry' },
];

const mode = ref<DemoMode>('list');

// Sparse arrays keep the home-page demo cheap while the engine only reads the
// visible window: 10,000 rows without allocating 10,000 objects.
const listItems = new Array(10_000);
const gridRows = new Array(2_500);
const gridColumns = 100;
const tableRows = new Array(5_000);
const tableColumns = [ 64, 268, 120 ];
const configuratorHref = normalizeHref('/configurator');
const docsHref = normalizeHref('/docs#frameworks');

function llmsHref(framework: string) {
  return normalizeHref(`/llms-${ framework }.txt`);
}
const masonryCards: MasonryCard[] = Array.from({ length: 1_500 }, (_, id) => ({
  id,
  hue: (id * 137.5) % 360,
  lines: 2 + (id % 4),
}));

function masonryHeight(card: MasonryCard | undefined) {
  return card
    ? 48 + card.lines * 20
    : 100;
}
</script>

<template>
  <section class="mb-10" aria-label="Quick start and live demo">
    <div class="grid grid-cols-1 @4xl:grid-cols-2 gap-6">
      <div class="card bg-base-300 shadow-strong border-2 border-primary/20">
        <div class="card-body p-4 @4xl:p-6">
          <h2 class="card-title text-xl text-primary">
            Install and render your first list
          </h2>
          <p class="text-sm opacity-70 -mt-1 flex-none">
            Pick an adapter. Every package wraps the same zero-dependency TypeScript engine; the
            configurator generates table, grid, masonry and extension code for your choices.
          </p>

          <FrameworkTabs :frameworks="WORKSPACE_FRAMEWORK_TABS">
            <template #default="{ active }">
              <CodeBlock
                v-if="active === 'vue'"
                lang="bash"
                code="npm i @pdanpdan/virtual-scroll-vue"
              />
              <CodeBlock
                v-else-if="active === 'react'"
                lang="bash"
                code="npm i @pdanpdan/virtual-scroll-react"
              />
              <CodeBlock
                v-else-if="active === 'solid'"
                lang="bash"
                code="npm i @pdanpdan/virtual-scroll-solid"
              />
              <CodeBlock
                v-else-if="active === 'svelte'"
                lang="bash"
                code="npm i @pdanpdan/virtual-scroll-svelte"
              />
              <CodeBlock
                v-else-if="active === 'angular'"
                lang="bash"
                code="npm i @pdanpdan/virtual-scroll-angular"
              />
              <CodeBlock
                v-else
                lang="bash"
                code="npm i @pdanpdan/virtual-scroll-core"
              />

              <CodeBlock
                v-if="active === 'vue'"
                lang="vue"
                code="&lt;script setup>
import { VirtualScroll } from '@pdanpdan/virtual-scroll-vue';
import '@pdanpdan/virtual-scroll-vue/style.css';

const items = new Array(10_000);
&lt;/script>

&lt;template>
  &lt;VirtualScroll :items=&quot;items&quot; :item-size=&quot;50&quot; class=&quot;h-96&quot;>
    &lt;template #item=&quot;{ index }&quot;>
      &lt;div class=&quot;row&quot;>Row #{{ index }}&lt;/div>
    &lt;/template>
  &lt;/VirtualScroll>
&lt;/template>"
              />
              <CodeBlock
                v-else-if="active === 'react'"
                lang="tsx"
                code="import { VirtualScroll } from '@pdanpdan/virtual-scroll-react';

const items = new Array(10_000);

export function Demo() {
  return (
    &lt;VirtualScroll
      items={items}
      itemSize={50}
      style={{ blockSize: 384 }}
      renderItem={(item, slot) => &lt;div>Row #{slot.index}&lt;/div>}
    />
  );
}"
              />
              <CodeBlock
                v-else-if="active === 'solid'"
                lang="tsx"
                code="import { VirtualScroll } from '@pdanpdan/virtual-scroll-solid';

const items = new Array(10_000);

export function Demo() {
  return (
    &lt;div style=&quot;block-size: 384px&quot;>
      &lt;VirtualScroll
        items={items}
        itemSize={50}
        renderItem={(item, slot) => &lt;div>Row #{slot.index}&lt;/div>}
      />
    &lt;/div>
  );
}"
              />
              <CodeBlock
                v-else-if="active === 'svelte'"
                lang="svelte"
                code="&lt;script lang=&quot;ts&quot;>
  import { VirtualScroll } from '@pdanpdan/virtual-scroll-svelte';
  const config = { items: new Array(10_000), itemSize: 50 };
&lt;/script>

&lt;div style=&quot;block-size: 384px&quot;>
  &lt;VirtualScroll props={config} let:index>
    &lt;div>Row #{index}&lt;/div>
  &lt;/VirtualScroll>
&lt;/div>"
              />
              <CodeBlock
                v-else-if="active === 'angular'"
                lang="ts"
                code="import { Component } from '@angular/core';
import { VirtualScrollComponent } from '@pdanpdan/virtual-scroll-angular';

@Component({
  selector: 'app-demo',
  standalone: true,
  imports: [VirtualScrollComponent],
  template: `
    &lt;virtual-scroll [props]=&quot;config&quot; style=&quot;block-size: 384px&quot;>
      &lt;ng-template #item let-index>Row #{{ index }}&lt;/ng-template>
    &lt;/virtual-scroll>
  `,
})
export class DemoComponent {
  readonly config = { items: new Array(10_000), itemSize: 50 };
}"
              />
              <CodeBlock
                v-else
                lang="ts"
                code="import { createVirtualScroll } from '@pdanpdan/virtual-scroll-core';

const engine = createVirtualScroll({
  items: new Array(10_000),
  itemSize: 50,
  container: scrollElement,
  hostRef: scrollElement,
});

engine.subscribe(() => render(engine.getSnapshot().renderedItems));
engine.mount();"
              />

              <div class="mt-3 flex flex-wrap items-center gap-3 text-xs">
                <a class="link link-primary font-bold" :href="configuratorHref">Open configurator</a>
                <span class="opacity-40">·</span>
                <a class="link" :href="docsHref">Adapter docs</a>
                <span class="opacity-40">·</span>
                <a class="link" :href="llmsHref(active)" target="_blank" rel="external">llms-{{ active }}.txt for AI assistants</a>
              </div>
            </template>
          </FrameworkTabs>
        </div>
      </div>

      <div class="card bg-base-300 shadow-strong border-2 border-secondary/20 self-start">
        <div class="card-body p-4 @4xl:p-6">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <h2 class="card-title text-xl text-secondary">
              Live demo
            </h2>
            <div class="join" role="group" aria-label="Demo layout">
              <button
                v-for="option in DEMO_MODES"
                :key="option.id"
                type="button"
                class="btn btn-xs join-item"
                :class="mode === option.id ? 'btn-primary' : 'btn-ghost'"
                :aria-pressed="mode === option.id"
                @click="mode = option.id"
              >
                {{ option.label }}
              </button>
            </div>
          </div>
          <p class="text-sm opacity-70 -mt-1 flex-none">
            Real components with sparse index-only data. Scroll, and watch the mounted row count stay small.
          </p>

          <VirtualScroll
            v-if="mode === 'list'"
            class="h-96 rounded-box border border-base-content/10"
            :items="listItems"
            :item-size="44"
            :virtual-scrollbar="true"
            aria-label="10,000 row list demo"
          >
            <template #item="{ index }">
              <div class="flex h-full items-center gap-3 border-b border-base-content/5 px-4 text-sm">
                <span class="w-16 font-mono text-xs opacity-40">#{{ index }}</span>
                <span class="font-bold">Virtual row {{ index }}</span>
                <span class="badge badge-sm badge-ghost ms-auto">list</span>
              </div>
            </template>
          </VirtualScroll>

          <VirtualScroll
            v-else-if="mode === 'grid'"
            class="h-96 rounded-box border border-base-content/10"
            direction="both"
            :items="gridRows"
            :item-size="72"
            :column-count="gridColumns"
            :column-width="180"
            :gap="8"
            :column-gap="8"
            :virtual-scrollbar="true"
            :aria-label="`2,500 by ${ gridColumns } grid demo`"
          >
            <template #item="{ index, columnRange, getColumnWidth }">
              <div class="flex min-h-full items-stretch" :style="{ gap: '8px' }">
                <div
                  v-for="c in (columnRange.end - columnRange.start)"
                  :key="`${ index }-${ c }`"
                  class="box-border flex shrink-0 flex-col justify-center rounded-box border border-base-content/10 bg-base-200/60 px-3"
                  :style="{ inlineSize: `${ getColumnWidth(columnRange.start + c - 1) }px` }"
                >
                  <span class="font-mono text-xs opacity-40">r{{ index }} · c{{ columnRange.start + c - 1 }}</span>
                  <span class="text-sm font-bold">Grid cell</span>
                </div>
              </div>
            </template>
          </VirtualScroll>

          <VirtualScrollTable
            v-else-if="mode === 'table'"
            class="h-96 rounded-box border border-base-content/10 table-zebra"
            :items="tableRows"
            flow-table
            :column-widths="tableColumns"
            :virtual-scrollbar="true"
            aria-label="5,000 row table demo"
          >
            <template #header>
              <tr class="bg-base-200">
                <th class="text-end text-xs">#</th>
                <th class="text-xs">Name</th>
                <th class="text-center text-xs">Status</th>
              </tr>
            </template>
            <template #item="{ index }">
              <td class="px-3 py-2 text-end font-mono text-xs opacity-50">{{ index }}</td>
              <td class="px-3 py-2 text-sm font-bold">User {{ index }}</td>
              <td class="px-3 py-2 text-center">
                <span class="badge badge-sm" :class="index % 3 === 0 ? 'badge-success' : 'badge-ghost'">
                  {{ index % 3 === 0 ? 'Active' : 'Idle' }}
                </span>
              </td>
            </template>
          </VirtualScrollTable>

          <VirtualScrollMasonry
            v-else
            class="h-96 rounded-box border border-base-content/10"
            :items="masonryCards"
            :item-height="masonryHeight"
            :target-column-width="170"
            :min-columns="1"
            :max-columns="4"
            :gap="10"
            :virtual-scrollbar="true"
            aria-label="1,500 card masonry demo"
          >
            <template #item="{ item, index }">
              <div v-if="item" class="relative h-full">
                <div
                  class="absolute inset-0 rounded-box border border-base-content/10"
                  :style="{ backgroundColor: `hsl(${ item.hue }, 55%, 78%)` }"
                />
                <div class="relative p-2 text-xs text-neutral">
                  <span class="rounded bg-base-300/50 px-1.5 py-0.5 font-mono font-bold text-base-content">#{{ index }}</span>
                  <p
                    v-for="line in item.lines"
                    :key="line"
                    class="m-0 mt-1 leading-4 text-neutral/80"
                  >
                    Card {{ index }} · line {{ line }}
                  </p>
                </div>
              </div>
            </template>
          </VirtualScrollMasonry>
        </div>
      </div>
    </div>
  </section>
</template>
