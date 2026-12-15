<script setup lang="ts">
import type { VirtualScrollInstance } from '@pdanpdan/virtual-scroll-vue';

import { VirtualScroll } from '@pdanpdan/virtual-scroll-vue';
import { onMounted, ref } from 'vue';

import '@pdanpdan/virtual-scroll-vue/style.css';

const COUNT = 100_000;
const scenario = new URLSearchParams(window.location.search).get('scenario') ?? 'dynamic';
const isHorizontal = scenario === 'horizontal';
const isFixed = scenario === 'fixed';

const items = new Array(COUNT);
const scrollRef = ref<VirtualScrollInstance | null>(null);

function rowHeight(index: number) {
  return isFixed
    ? 48
    : 40 + (index % 3) * 32;
}

const itemSize = isHorizontal
  ? 80
  : (isFixed
    ? 48
    : undefined);

function jump(index: number, behavior: 'auto' | 'smooth') {
  // Instant is used for the cross-library jump metric: our default behavior is
  // 'smooth', while TanStack/virtua scrollToIndex are instant unless requested.
  // Horizontal lists place items on the X axis (colIndex), vertical on Y.
  if (isHorizontal) {
    scrollRef.value?.scrollToIndex(null, index, { align: 'start', behavior });
  } else {
    scrollRef.value?.scrollToIndex(index, null, { align: 'start', behavior });
  }
}

onMounted(() => {
  window.__bench = {
    ready: false,
    mountMs: 0,
    jump: (index: number) => jump(index, 'auto'),
    jumpSmooth: (index: number) => jump(index, 'smooth'),
  };
});
</script>

<template>
  <VirtualScroll
    ref="scrollRef"
    :items="items"
    :item-size="itemSize"
    :direction="isHorizontal ? 'horizontal' : 'vertical'"
    class="bench-scroller"
    :class="{ 'bench-scroller--horizontal': isHorizontal }"
  >
    <template #item="{ index }">
      <div
        class="bench-row"
        :style="isHorizontal
          ? { blockSize: '100%', inlineSize: '100%' }
          : { blockSize: `${ rowHeight(index) }px` }"
      >
        Row #{{ index }}
      </div>
    </template>
  </VirtualScroll>
</template>
