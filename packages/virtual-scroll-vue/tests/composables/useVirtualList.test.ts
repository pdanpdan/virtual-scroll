import type { UseVirtualListReturn } from '../../src/composables/useVirtualList';
import type { VirtualListProps } from '@pdanpdan/virtual-scroll-core/list';

import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { defineComponent, h, nextTick, ref } from 'vue';

import { useVirtualList } from '../../src/composables/useVirtualList';
import { setupMocks } from '../test-helper';

describe('useVirtualList', () => {
  it('exposes refs and keeps the engine in sync with shallow prop and array mutations', async () => {
    setupMocks();
    const container = document.createElement('div');
    Object.defineProperty(container, 'clientHeight', { configurable: true, value: 100 });
    document.body.append(container);
    const source = ref<VirtualListProps<number>>({
      items: [ 1, 2, 3 ],
      itemSize: 40,
      container,
    });
    let api!: UseVirtualListReturn<number>;

    const wrapper = mount(defineComponent({
      setup() {
        api = useVirtualList<number>(source);
        return () => h('div');
      },
    }));
    await nextTick();
    await nextTick();

    expect('updateProps' in api).toBe(false);
    expect(api.viewportSize.value).toBe(100);
    expect(api.totalSize.value).toBe(120);
    expect(api.range.value.start).toBe(0);
    expect(api.renderedItems.value.map((row) => row.index)).toEqual([ 0, 1, 2 ]);

    // Replacing the reactive props object updates the params.
    source.value = { ...source.value, itemSize: 50 };
    await nextTick();
    expect(api.totalSize.value).toBe(150);

    // In-place array mutations are observed through items.length.
    source.value.items.push(4);
    await nextTick();
    expect(api.totalSize.value).toBe(200);

    // Returned methods drive the engine.
    api.scrollToOffset(75);
    expect(api.scrollOffset.value).toBe(75);
    expect(container.scrollTop).toBe(75);
    api.scrollToIndex(3, { align: 'start' });
    expect(api.scrollOffset.value).toBe(100);

    wrapper.unmount();
    container.remove();
    // Changes after unmount do not throw.
    source.value.items.push(5);
    await nextTick();
  });
});
