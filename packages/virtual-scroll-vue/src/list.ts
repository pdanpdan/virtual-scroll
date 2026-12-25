export { default as VirtualList } from './components/VirtualList.vue';
export type { VirtualListComponentProps } from './components/VirtualList.vue';
export { useVirtualList } from './composables/useVirtualList';
export type { UseVirtualListReturn } from './composables/useVirtualList';

export type {
  VirtualListEngine,
  VirtualListItem,
  VirtualListProps,
  VirtualListRange,
  VirtualListReturn,
  VirtualListScrollOptions,
  VirtualListSnapshot,
} from '@pdanpdan/virtual-scroll-core/list';
