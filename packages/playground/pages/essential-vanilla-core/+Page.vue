<script setup lang="ts">
import type { VirtualScrollEngine, VirtualScrollProps } from '@pdanpdan/virtual-scroll-core';

import { createRenderModel, createVirtualScroll } from '@pdanpdan/virtual-scroll-core';
import { onMounted, onUnmounted, ref } from 'vue';

import ExampleContainer from '#/components/ExampleContainer.vue';

import { html as highlightedCode } from './+Page.vue?highlight';

const ROW_COUNT = 100_000;
const ITEM_SIZE = 48;

const hostRef = ref<HTMLDivElement | null>(null);
const jumpIndex = ref(50_000);
const mounted = ref(false);

let engine: VirtualScrollEngine | undefined;
let unsubscribe: (() => void) | undefined;

function jump() {
  engine?.scrollToIndex(Math.min(Math.max(jumpIndex.value, 0), ROW_COUNT - 1), null, { align: 'center' });
}

onMounted(() => {
  const host = hostRef.value;
  if (!host) {
    return;
  }

  // Plain DOM rendering: the core engine knows nothing about frameworks.
  const wrapper = document.createElement('div');
  wrapper.className = 'vanilla-core-wrapper';
  host.appendChild(wrapper);

  const items = new Array(ROW_COUNT);
  const props: VirtualScrollProps = {
    items,
    itemSize: ITEM_SIZE,
    container: host,
    hostRef: host,
  };

  const rows = new Map<number, HTMLDivElement>();

  engine = createVirtualScroll(props);

  const render = () => {
    const snapshot = engine!.getSnapshot();
    const model = createRenderModel({
      props,
      renderedItems: snapshot.renderedItems,
      renderedVirtualWidth: snapshot.renderedVirtualWidth,
      renderedVirtualHeight: snapshot.renderedVirtualHeight,
      isHydrated: snapshot.isHydrated,
      isRtl: snapshot.isRtl,
    });

    Object.assign(host.style, model.containerStyle);
    Object.assign(wrapper.style, model.wrapperStyle);
    for (const [ name, value ] of Object.entries(model.wrapperAttrs)) {
      if (value !== undefined) {
        wrapper.setAttribute(name, String(value));
      }
    }

    const active = new Set<number>();
    for (const item of snapshot.renderedItems) {
      active.add(item.index);
      let row = rows.get(item.index);
      if (!row) {
        row = document.createElement('div');
        row.className = 'vanilla-core-row';
        row.textContent = `Row #${ item.index }`;
        wrapper.appendChild(row);
        rows.set(item.index, row);
      }
      Object.assign(row.style, model.getItemStyle(item));
      for (const [ name, value ] of Object.entries(model.getItemAttrs(item))) {
        if (value !== undefined) {
          row.setAttribute(name, String(value));
        }
      }
    }
    for (const [ index, row ] of rows) {
      if (!active.has(index)) {
        row.remove();
        rows.delete(index);
      }
    }
  };

  unsubscribe = engine.subscribe(render);
  engine.mount();
  render();
  mounted.value = true;
});

onUnmounted(() => {
  unsubscribe?.();
  engine?.unmount();
  engine = undefined;
});
</script>

<template>
  <ExampleContainer :code="highlightedCode">
    <template #title>
      <span class="example-title example-title--group-1">Core / Vanilla TS</span>
    </template>

    <template #description>
      {{ ROW_COUNT.toLocaleString() }} fixed-height rows rendered with plain DOM APIs through
      <code>createVirtualScroll</code> and <code>createRenderModel</code> - no framework adapter involved.
      Rows get an explicit <code>position: absolute; inset-block-start: 0; inset-inline-start: 0</code> CSS rule:
      the render model supplies sizes, offsets and transforms, but not item positioning.
    </template>

    <template #subtitle>
      Framework-independent engine driving plain DOM elements
    </template>

    <template #controls>
      <div class="flex flex-wrap items-center gap-3 text-sm">
        <label class="flex items-center gap-2">
          <span class="font-semibold opacity-70">Jump to index</span>
          <input
            v-model.number="jumpIndex"
            type="number"
            min="0"
            :max="ROW_COUNT - 1"
            class="input input-bordered input-sm w-28"
          />
        </label>
        <button type="button" class="btn btn-primary btn-sm" :disabled="!mounted" @click="jump">
          Scroll to index
        </button>
        <span class="opacity-60 text-xs">
          Engine mounts on the browser only; the DOM above is created directly by this page.
        </span>
      </div>
    </template>

    <div ref="hostRef" class="example-container vanilla-core-host" aria-label="Vanilla core list" />
  </ExampleContainer>
</template>

<style scoped>
.vanilla-core-host {
  block-size: min(70svh, 640px);
  overflow: auto;
  position: relative;
}

.vanilla-core-host :deep(.vanilla-core-row) {
  position: absolute;
  inset-block-start: 0;
  inset-inline-start: 0;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  padding-inline: 1rem;
  border-block-end: 1px solid color-mix(in oklab, var(--color-base-content) 12%, transparent);
  font-weight: 600;
}
</style>
