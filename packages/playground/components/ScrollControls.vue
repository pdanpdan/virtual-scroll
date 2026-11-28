<script setup lang="ts">
import type { ScrollAlignment, ScrollAlignmentOptions } from '@pdanpdan/virtual-scroll-vue';

import { ref, watch } from 'vue';

const props = withDefaults(defineProps<{
  itemCount?: number;
  direction?: string;
  columnCount?: number;
  columnWidth?: number;
  itemSize?: number;
  bufferBefore?: number;
  bufferAfter?: number;
  sectionCount?: number;
  itemsPerSection?: number;
  stickyHeader?: boolean | undefined;
  stickyFooter?: boolean | undefined;
  virtualScrollbar?: boolean | undefined;
}>(), {
  direction: 'vertical',
  stickyHeader: undefined,
  stickyFooter: undefined,
  virtualScrollbar: undefined,
});

const emit = defineEmits<{
  (e: 'update:itemCount', value: number): void;
  (e: 'update:sectionCount', value: number): void;
  (e: 'update:itemsPerSection', value: number): void;
  (e: 'update:columnCount', value: number): void;
  (e: 'update:columnWidth', value: number): void;
  (e: 'update:itemSize', value: number): void;
  (e: 'update:bufferBefore', value: number): void;
  (e: 'update:bufferAfter', value: number): void;
  (e: 'update:stickyHeader', value: boolean): void;
  (e: 'update:stickyFooter', value: boolean): void;
  (e: 'update:virtualScrollbar', value: boolean): void;
  (e: 'scrollToIndex', row: number | null, col: number | null, align: ScrollAlignment | ScrollAlignmentOptions): void;
  (e: 'scrollToOffset', x: number | null, y: number | null): void;
  (e: 'refresh'): void;
}>();

const localItemCount = ref(props.itemCount ?? 0);
const localItemSize = ref(props.itemSize ?? 40);
const localSectionCount = ref(props.sectionCount ?? 10);
const localItemsPerSection = ref(props.itemsPerSection ?? 10);
const localColumnCount = ref(props.columnCount ?? 0);
const localColumnWidth = ref(props.columnWidth ?? 0);
const localBufferBefore = ref(props.bufferBefore ?? 5);
const localBufferAfter = ref(props.bufferAfter ?? 5);
const localStickyHeader = ref(props.stickyHeader ?? false);
const localStickyFooter = ref(props.stickyFooter ?? false);
const localVirtualScrollbar = ref(props.virtualScrollbar ?? true);

const targetIndex = ref(0);
const targetColumn = ref(0);
const targetOffsetX = ref(0);
const targetOffsetY = ref(0);
const scrollAlignX = ref<ScrollAlignment>('auto');
const scrollAlignY = ref<ScrollAlignment>('auto');

function updateCounts() {
  if (props.itemCount !== undefined) {
    emit('update:itemCount', localItemCount.value);
  }
  if (props.itemSize !== undefined) {
    emit('update:itemSize', localItemSize.value);
  }
  if (props.sectionCount !== undefined) {
    emit('update:sectionCount', localSectionCount.value);
  }
  if (props.itemsPerSection !== undefined) {
    emit('update:itemsPerSection', localItemsPerSection.value);
  }
  if (props.direction === 'both') {
    emit('update:columnCount', localColumnCount.value);
    emit('update:columnWidth', localColumnWidth.value);
  }
}

watch(localBufferBefore, (val) => emit('update:bufferBefore', val));
watch(localBufferAfter, (val) => emit('update:bufferAfter', val));
watch(localStickyHeader, (val) => emit('update:stickyHeader', val));
watch(localStickyFooter, (val) => emit('update:stickyFooter', val));
watch(localVirtualScrollbar, (val) => emit('update:virtualScrollbar', val));

watch(() => props.itemCount, (val) => localItemCount.value = val ?? 0);
watch(() => props.itemSize, (val) => localItemSize.value = val ?? 40);
watch(() => props.sectionCount, (val) => localSectionCount.value = val ?? 10);
watch(() => props.itemsPerSection, (val) => localItemsPerSection.value = val ?? 10);
watch(() => props.columnCount, (val) => localColumnCount.value = val ?? 0);
watch(() => props.columnWidth, (val) => localColumnWidth.value = val ?? 0);
watch(() => props.bufferBefore, (val) => localBufferBefore.value = val ?? 5);
watch(() => props.bufferAfter, (val) => localBufferAfter.value = val ?? 5);
watch(() => props.stickyHeader, (val) => localStickyHeader.value = val ?? false);
watch(() => props.stickyFooter, (val) => localStickyFooter.value = val ?? false);
watch(() => props.virtualScrollbar, (val) => localVirtualScrollbar.value = val ?? true);

function handleScrollToIndex() {
  const align = { x: scrollAlignX.value, y: scrollAlignY.value };
  if (props.direction === 'both') {
    emit('scrollToIndex', targetIndex.value, targetColumn.value, align);
  } else if (props.direction === 'horizontal') {
    emit('scrollToIndex', null, targetColumn.value, align);
  } else {
    emit('scrollToIndex', targetIndex.value, null, align);
  }
}

function handleScrollToOffset() {
  if (props.direction === 'both') {
    emit('scrollToOffset', targetOffsetX.value, targetOffsetY.value);
  } else if (props.direction === 'horizontal') {
    emit('scrollToOffset', targetOffsetX.value, null);
  } else {
    emit('scrollToOffset', null, targetOffsetY.value);
  }
}
</script>

<template>
  <ul class="min-w-80 list bg-base-300 rounded-box shadow-soft text-sm pointer-events-auto">
    <li class="list-row py-0 items-center border-b border-base-content/5">
      <div class="list-col-grow flex flex-wrap gap-3 items-center">
        <div class="py-4 font-bold text-xs small-caps tracking-widest opacity-50">Controls</div>

        <div class="grow" />

        <button class="btn btn-sm btn-soft btn-warning w-20" @click="emit('refresh')">Refresh</button>
      </div>
    </li>

    <li class="list-row py-2">
      <div class="list-col-grow flex flex-wrap gap-3 items-center">
        <label v-if="itemCount !== undefined" class="floating-label p-0">
          <span class="text-xs font-bold small-caps text-base-content/50">Items #</span>
          <input v-model.number="localItemCount" type="number" placeholder=" " class="input input-bordered input-sm text-end w-24 font-mono" />
        </label>

        <label v-if="sectionCount !== undefined" class="floating-label p-0">
          <span class="text-xs font-bold small-caps text-base-content/50">Sections #</span>
          <input v-model.number="localSectionCount" type="number" placeholder=" " class="input input-bordered input-sm text-end w-24 font-mono" />
        </label>

        <label v-if="itemsPerSection !== undefined" class="floating-label p-0">
          <span class="text-xs font-bold small-caps text-base-content/50">Items/Sec</span>
          <input v-model.number="localItemsPerSection" type="number" placeholder=" " class="input input-bordered input-sm text-end w-24 font-mono" />
        </label>

        <label v-if="itemSize !== undefined" class="floating-label p-0">
          <span class="text-xs font-bold small-caps text-base-content/50">Item Size</span>
          <input v-model.number="localItemSize" type="number" placeholder=" " class="input input-bordered input-sm text-end w-24 font-mono" />
        </label>

        <template v-if="direction === 'both'">
          <div class="w-full xl:hidden" />

          <label class="floating-label p-0">
            <span class="text-xs font-bold small-caps text-base-content/50">Cols #</span>
            <input v-model.number="localColumnCount" type="number" placeholder=" " class="input input-bordered input-sm text-end w-24 font-mono" />
          </label>
          <label class="floating-label p-0">
            <span class="text-xs font-bold small-caps text-base-content/50">Col Width</span>
            <input v-model.number="localColumnWidth" type="number" placeholder=" " class="input input-bordered input-sm text-end w-24 font-mono" />
          </label>
        </template>

        <div class="grow" />

        <button class="btn btn-sm btn-soft btn-primary w-20" @click="updateCounts">Update</button>
      </div>
    </li>

    <li v-if="bufferBefore !== undefined || bufferAfter !== undefined" class="list-row py-2 border-t border-base-content/5">
      <div class="list-col-grow flex flex-wrap gap-3 items-center">
        <label v-if="bufferBefore !== undefined" class="floating-label p-0">
          <span class="text-xs font-bold small-caps text-base-content/50">Buffer Pre</span>
          <input v-model.number="localBufferBefore" type="number" placeholder=" " class="input input-bordered input-sm text-end w-24 font-mono" />
        </label>
        <label v-if="bufferAfter !== undefined" class="floating-label p-0">
          <span class="text-xs font-bold small-caps text-base-content/50">Buffer Post</span>
          <input v-model.number="localBufferAfter" type="number" placeholder=" " class="input input-bordered input-sm text-end w-24 font-mono" />
        </label>
      </div>
    </li>

    <li v-if="stickyHeader !== undefined || stickyFooter !== undefined || virtualScrollbar !== undefined" class="list-row py-2 border-t border-base-content/5">
      <div class="list-col-grow flex flex-wrap gap-3 items-center">
        <label v-if="stickyHeader !== undefined" class="flex gap-2 items-center cursor-pointer select-none">
          <input v-model="localStickyHeader" type="checkbox" class="checkbox checkbox-sm checkbox-primary" />
          <span class="text-xs font-semibold opacity-70">Sticky Header</span>
        </label>
        <label v-if="stickyFooter !== undefined" class="flex gap-2 items-center cursor-pointer select-none">
          <input v-model="localStickyFooter" type="checkbox" class="checkbox checkbox-sm checkbox-primary" />
          <span class="text-xs font-semibold opacity-70">Sticky Footer</span>
        </label>
        <label v-if="virtualScrollbar !== undefined" class="flex gap-2 items-center cursor-pointer select-none">
          <input v-model="localVirtualScrollbar" type="checkbox" class="checkbox checkbox-sm checkbox-primary" />
          <span class="text-xs font-semibold opacity-70">Virtual Scrollbars</span>
        </label>
      </div>
    </li>

    <li class="list-row py-2 border-t border-base-content/5">
      <div class="list-col-grow flex flex-wrap gap-3 items-center">
        <label v-if="direction !== 'horizontal'" class="floating-label p-0">
          <span class="text-xs font-bold small-caps text-base-content/50">{{ direction === 'both' ? 'Row' : 'Item' }} #</span>
          <input v-model.number="targetIndex" type="number" placeholder=" " class="input input-bordered input-sm text-end w-24 font-mono" />
        </label>

        <label v-if="direction !== 'horizontal'" class="floating-label p-0">
          <span class="text-xs font-bold small-caps text-base-content/50">Align Y</span>
          <select v-model="scrollAlignY" class="select select-bordered select-sm w-24">
            <option value="start">Start</option>
            <option value="center">Center</option>
            <option value="end">End</option>
            <option value="auto">Auto</option>
          </select>
        </label>

        <div v-if="direction === 'both'" class="w-full xl:hidden" />

        <label v-if="direction !== 'vertical'" class="floating-label p-0">
          <span class="text-xs font-bold small-caps text-base-content/50">{{ direction === 'both' ? 'Col' : 'Item' }} #</span>
          <input v-model.number="targetColumn" type="number" placeholder=" " class="input input-bordered input-sm text-end w-24 font-mono" />
        </label>

        <label v-if="direction !== 'vertical'" class="floating-label p-0">
          <span class="text-xs font-bold small-caps text-base-content/50">Align X</span>
          <select v-model="scrollAlignX" class="select select-bordered select-sm w-24">
            <option value="start">Start</option>
            <option value="center">Center</option>
            <option value="end">End</option>
            <option value="auto">Auto</option>
          </select>
        </label>

        <div class="grow" />

        <button class="btn btn-sm btn-soft btn-secondary w-20" @click="handleScrollToIndex">Scroll #</button>
      </div>
    </li>

    <li class="list-row py-2 border-t border-base-content/5">
      <div class="list-col-grow flex flex-wrap gap-3 items-center justify-between">
        <label v-if="direction !== 'horizontal'" class="floating-label p-0">
          <span class="text-xs font-bold small-caps text-base-content/50">{{ direction === 'both' ? 'Y' : 'Offset' }} (px)</span>
          <input v-model.number="targetOffsetY" type="number" placeholder=" " class="input input-bordered input-sm text-end w-24 font-mono" />
        </label>

        <label v-if="direction !== 'vertical'" class="floating-label p-0">
          <span class="text-xs font-bold small-caps text-base-content/50">{{ direction === 'both' ? 'X' : 'Offset' }} (px)</span>
          <input v-model.number="targetOffsetX" type="number" placeholder=" " class="input input-bordered input-sm text-end w-24 font-mono" />
        </label>

        <div class="grow" />

        <button class="btn btn-sm btn-soft btn-secondary w-20" @click="handleScrollToOffset">Scroll px</button>
      </div>
    </li>
  </ul>
</template>
