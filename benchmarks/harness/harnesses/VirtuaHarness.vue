<script setup lang="ts">
import type { VListHandle } from 'virtua/vue';

import { VList } from 'virtua/vue';
import { onMounted, ref } from 'vue';

const COUNT = 100_000;
const scenario = new URLSearchParams(window.location.search).get('scenario') ?? 'dynamic';
const isHorizontal = scenario === 'horizontal';
const isFixed = scenario === 'fixed';
const items = Array.from({ length: COUNT }, (_, index) => index);
const listRef = ref<VListHandle | null>(null);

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

function jump(index: number, smooth: boolean) {
  listRef.value?.scrollToIndex(index, { align: 'start', smooth });
}

onMounted(() => {
  window.__bench = {
    ready: false,
    mountMs: 0,
    jump: (index: number) => jump(index, false),
    jumpSmooth: (index: number) => jump(index, true),
  };
});
</script>

<template>
  <VList
    ref="listRef"
    :data="items"
    :item-size="itemSize"
    :horizontal="isHorizontal"
    class="bench-scroller"
    :class="{ 'bench-scroller--horizontal': isHorizontal }"
    :style="{ blockSize: '640px', inlineSize: '720px' }"
  >
    <template #default="{ index }">
      <div
        class="bench-row"
        :style="isHorizontal
          ? { blockSize: '100%', inlineSize: '100%' }
          : { blockSize: `${ rowHeight(index) }px` }"
      >
        Row #{{ index }}
      </div>
    </template>
  </VList>
</template>
