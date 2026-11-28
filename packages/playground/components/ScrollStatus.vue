<script setup lang="ts">
import type { ColumnRange, MasonryScrollDetails, ScrollDetails } from '@pdanpdan/virtual-scroll-vue';

import { computed, onMounted, onUnmounted, ref, watch } from 'vue';

import { currentFps, efficiency, refreshRate, startDetection, stopDetection } from '#/lib/fps';

const props = defineProps<{
  /** Scroll details of a `VirtualScroll`/`VirtualScrollTable` or `VirtualScrollMasonry` instance. */
  scrollDetails: ScrollDetails | MasonryScrollDetails | null;
  direction?: string;
  columnRange?: ColumnRange;
  /** CSS selector of the virtualized container whose live DOM row count is shown. */
  domCountSelector?: string;
}>();

const itemsRange = computed(() => ({
  start: props.scrollDetails?.range?.start ?? 0,
  end: props.scrollDetails?.range?.end ?? 0,
}));

// Proof-of-scope readout: the actual number of mounted item nodes stays bounded
// no matter the dataset size. Only counted on the client (mounted) to keep the
// server-rendered markup identical during hydration.
const domCount = ref(0);
const isMounted = ref(false);
function syncDomCount() {
  if (!isMounted.value || !props.domCountSelector || typeof document === 'undefined') {
    return;
  }
  domCount.value = document.querySelectorAll(`${ props.domCountSelector } .virtual-scroll-item`).length;
}
onMounted(() => {
  isMounted.value = true;
  syncDomCount();
});

/**
 * The mounted-window readout only changes when a range changes, so the
 * document-wide count does not run on every scroll frame.
 */
const rangesKey = computed(() => [
  itemsRange.value.start,
  itemsRange.value.end,
  props.columnRange?.start ?? 0,
  props.columnRange?.end ?? 0,
].join(':'));
watch(rangesKey, syncDomCount);

const fpsClass = computed(() => {
  const val = efficiency.value;
  if (val > 90) {
    return 'status-success';
  }
  return (val > 60)
    ? 'status-warning'
    : 'status-error';
});

onMounted(startDetection);
onUnmounted(stopDetection);
</script>

<template>
  <ul class="min-w-84 list bg-base-300 rounded-box shadow-soft text-sm pointer-events-auto">
    <li class="list-row py-4 items-center border-b border-base-content/5">
      <div class="font-bold text-xs small-caps tracking-widest opacity-50">Scroll Status</div>
      <div class="grid *:[grid-area:1/1]">
        <div v-if="scrollDetails?.isScrolling" class="status status-lg animate-ping" :class="fpsClass" />
        <div class="status status-lg" :class="fpsClass" />
      </div>
      <div />
      <div v-if="refreshRate" class="font-mono -mb-1 text-sm font-extrabold flex items-center gap-2 text-base-content/80">
        {{ currentFps }} / {{ refreshRate }} <span class="small-caps tracking-tighter opacity-50">fps</span>
      </div>
    </li>

    <li class="list-row py-2 items-center">
      <div class="text-xs font-bold small-caps opacity-40 tracking-wider">Direction</div>
      <div />
      <div class="small-caps font-extrabold text-primary tracking-widest text-xs">{{ direction || 'vertical' }}</div>
    </li>

    <li class="list-row py-2 items-center border-t border-base-content/5">
      <div class="text-xs font-bold small-caps opacity-40 tracking-wider">Current Item #</div>
      <div />
      <div class="inline-flex font-mono font-bold text-primary">
        {{ scrollDetails?.currentIndex || '-' }}
        <template v-if="direction === 'both'">
          <span class="opacity-50 mx-1">&times;</span>
          {{ scrollDetails?.currentColIndex }}
        </template>
      </div>
    </li>

    <li class="list-row py-2 items-center border-t border-base-content/5">
      <div class="text-xs font-bold small-caps opacity-40 tracking-wider">Rendered Range #</div>
      <div />
      <div class="inline-flex font-mono font-bold text-secondary">
        {{ itemsRange.start }}:{{ itemsRange.end }}
        <template v-if="columnRange">
          <span class="opacity-50 mx-1">&times;</span>
          {{ columnRange.start }}:{{ columnRange.end }}
        </template>
      </div>
    </li>

    <li v-if="domCountSelector" class="list-row py-2 items-center border-t border-base-content/5">
      <div class="text-xs font-bold small-caps opacity-40 tracking-wider">DOM Items #</div>
      <div />
      <div class="inline-flex font-mono font-bold text-accent">
        {{ isMounted ? domCount : '\u2014' }}
      </div>
    </li>

    <li class="list-row py-2 items-center border-t border-base-content/5">
      <div class="text-xs font-bold small-caps opacity-40 tracking-wider">Total Size (px)</div>
      <div />
      <div class="inline-flex font-mono font-bold text-base-content/70">
        <template v-if="direction !== 'vertical'">
          {{ Math.round(scrollDetails?.totalSize.width || 0) }}w
        </template>
        <template v-if="direction !== 'vertical' && direction !== 'horizontal'">
          <span class="opacity-50 mx-1">&times;</span>
        </template>
        <template v-if="direction !== 'horizontal'">
          {{ Math.round(scrollDetails?.totalSize.height || 0) }}h
        </template>
      </div>
    </li>

    <li class="list-row py-2 items-center border-t border-base-content/5">
      <div class="text-xs font-bold small-caps opacity-40 tracking-wider">Viewport Size (px)</div>
      <div />
      <div class="inline-flex font-mono font-bold text-base-content/70">
        <template v-if="direction !== 'vertical'">
          {{ Math.round(scrollDetails?.viewportSize.width || 0) }}w
        </template>
        <template v-if="direction !== 'vertical' && direction !== 'horizontal'">
          <span class="opacity-50 mx-1">&times;</span>
        </template>
        <template v-if="direction !== 'horizontal'">
          {{ Math.round(scrollDetails?.viewportSize.height || 0) }}h
        </template>
      </div>
    </li>

    <li class="list-row py-2 items-center border-t border-base-content/5">
      <div class="text-xs font-bold small-caps opacity-40 tracking-wider">Scroll Offset (px)</div>
      <div />
      <div class="inline-flex font-mono font-bold text-base-content/70">
        <template v-if="direction !== 'vertical'">
          {{ Math.round(scrollDetails?.scrollOffset.x || 0) }}x
        </template>
        <template v-if="direction !== 'vertical' && direction !== 'horizontal'">
          <span class="opacity-50 mx-1">&times;</span>
        </template>
        <template v-if="direction !== 'horizontal'">
          {{ Math.round(scrollDetails?.scrollOffset.y || 0) }}y
        </template>
      </div>
    </li>
  </ul>
</template>
