<script setup lang="ts">
import { useVirtualizer } from '@tanstack/vue-virtual';
import { computed, onMounted, ref } from 'vue';

const COUNT = 100_000;
const scenario = new URLSearchParams(window.location.search).get('scenario') ?? 'dynamic';
const isHorizontal = scenario === 'horizontal';
const isFixed = scenario === 'fixed';
const parentRef = ref<HTMLDivElement | null>(null);

function rowHeight(index: number) {
  return isFixed
    ? 48
    : 40 + (index % 3) * 32;
}

const rowVirtualizer = useVirtualizer(computed(() => ({
  count: COUNT,
  getScrollElement: () => parentRef.value,
  estimateSize: () => (isHorizontal
    ? 120
    : (isFixed ? 48 : 56)),
  horizontal: isHorizontal,
  overscan: 5,
})));

function setRowRef(el: unknown) {
  if (el instanceof Element) {
    rowVirtualizer.value.measureElement(el);
  }
}

function jump(index: number, behavior: 'auto' | 'smooth') {
  rowVirtualizer.value.scrollToIndex(index, { align: 'start', behavior });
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
  <div
    ref="parentRef"
    class="bench-scroller"
    :class="{ 'bench-scroller--horizontal': isHorizontal }"
  >
    <div
      :style="{
        position: 'relative',
        blockSize: isHorizontal ? '100%' : `${ rowVirtualizer.getTotalSize() }px`,
        inlineSize: isHorizontal ? `${ rowVirtualizer.getTotalSize() }px` : '100%',
      }"
    >
      <div
        v-for="virtualRow in rowVirtualizer.getVirtualItems()"
        :key="virtualRow.key"
        :ref="isFixed ? undefined : setRowRef"
        :data-index="virtualRow.index"
        :style="{
          position: 'absolute',
          insetInlineStart: 0,
          insetBlockStart: 0,
          inlineSize: isHorizontal ? '80px' : '100%',
          blockSize: isHorizontal ? '100%' : undefined,
          transform: isHorizontal ? `translateX(${ virtualRow.start }px)` : `translateY(${ virtualRow.start }px)`,
        }"
      >
        <div
          class="bench-row"
          :style="isHorizontal
            ? { blockSize: '100%', inlineSize: '100%' }
            : { blockSize: `${ rowHeight(virtualRow.index) }px` }"
        >
          Row #{{ virtualRow.index }}
        </div>
      </div>
    </div>
  </div>
</template>
