<script setup lang="ts" generic="T">
/**
 * Minimal single-axis virtual list for Vue 3: fixed or dynamic item sizes,
 * vertical or horizontal, element or window scrolling. Imports the shared base
 * styles and leaves optional features (scrollbars, sticky items, keyboard
 * navigation, grids, masonry) to the main entry.
 */
import type { VirtualListItem, VirtualListProps } from '@pdanpdan/virtual-scroll-core/list';
import type { VNodeChild } from 'vue';

import { computed, ref } from 'vue';

import { useVirtualList } from '../composables/useVirtualList';

import '../styles/base.css';

export interface VirtualListComponentProps<T = unknown> extends Omit<VirtualListProps<T>, 'hostRef'> {}

const props = defineProps<VirtualListComponentProps<T>>();

defineSlots<{
  item?: (slot: { item: T; index: number; offset: number; size: number; }) => VNodeChild;
}>();

const host = ref<HTMLElement | null>(null);
const {
  renderedItems,
  totalSize,
  scrollOffset,
  range,
  scrollToIndex,
  scrollToOffset,
  observeElement,
  refresh,
} = useVirtualList<T>(() => ({
  ...props,
  hostRef: host.value,
}) as unknown as VirtualListProps<T>);

const direction = computed(() => props.direction ?? 'vertical');
const isHorizontal = computed(() => direction.value === 'horizontal');

function wrapperStyle(): Record<string, string> {
  return isHorizontal.value
    ? { inlineSize: `${ totalSize.value }px`, blockSize: '100%' }
    : { blockSize: `${ totalSize.value }px` };
}

function itemStyle(row: VirtualListItem<T>): Record<string, string> {
  return isHorizontal.value
    ? {
      inlineSize: `${ row.size }px`,
      transform: `translateX(${ row.offset }px)`,
    }
    : {
      blockSize: `${ row.size }px`,
      transform: `translateY(${ row.offset }px)`,
    };
}

function observeRow(el: unknown, index: number): void {
  observeElement(el as Element | null, index);
}

defineExpose({
  scrollToIndex,
  scrollToOffset,
  refresh,
  scrollOffset,
  totalSize,
  range,
});
</script>

<template>
  <div
    ref="host"
    class="virtual-scroll-container virtual-scroll--hydrated"
    :class="[
      `virtual-scroll--${ direction }`,
    ]"
  >
    <div class="virtual-scroll-wrapper" :style="wrapperStyle()">
      <div
        v-for="row in renderedItems"
        :key="row.index"
        :ref="(el) => observeRow(el, row.index)"
        class="virtual-scroll-item"
        :style="itemStyle(row)"
      >
        <slot
          name="item"
          :item="row.item"
          :index="row.index"
          :offset="row.offset"
          :size="row.size"
        >
          {{ row.item }}
        </slot>
      </div>
    </div>
  </div>
</template>
