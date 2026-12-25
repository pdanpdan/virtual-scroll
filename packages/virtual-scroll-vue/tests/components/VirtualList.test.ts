import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { nextTick } from 'vue';

import VirtualList from '../../src/components/VirtualList.vue';
import { clearMocks, setupMocks } from '../test-helper';

interface ExposedList {
  scrollToIndex: (index: number, options?: { align?: 'start' | 'center' | 'end' | 'auto'; behavior?: 'auto' | 'smooth'; }) => void;
  scrollToOffset: (offset: number, options?: { behavior?: 'auto' | 'smooth'; }) => void;
  refresh: () => void;
  scrollOffset: number;
  totalSize: number;
  range: { start: number; end: number; };
}

const wrappers: Array<{ unmount: () => void; }> = [];

function mountList(props: Record<string, unknown>, slots?: Record<string, string>) {
  const wrapper = mount(VirtualList as never, {
    props: props as never,
    slots: slots as never,
    attachTo: document.body,
  });
  wrappers.push(wrapper);
  return wrapper;
}

afterEach(() => {
  for (const wrapper of wrappers.splice(0)) {
    wrapper.unmount();
  }
  clearMocks();
  document.body.innerHTML = '';
});

describe('virtualList', () => {
  it('renders a vertical fixed-size list, observes scrolling and exposes the API', async () => {
    setupMocks();
    const items = Array.from({ length: 100 }, (_, index) => `Item ${ index }`);
    const wrapper = mountList({
      items,
      itemSize: 40,
    }, {
      item: `<template #item="{ item, index, size, offset }"><span class="cell" :data-index="index">{{ item }}|{{ size }}|{{ offset }}</span></template>`,
    });
    await nextTick();
    await nextTick();
    await nextTick();

    const root = wrapper.find('.virtual-scroll-container');
    expect(root.classes()).toContain('virtual-scroll--vertical');
    expect(root.classes()).toContain('virtual-scroll--hydrated');
    const wrapperEl = wrapper.find('.virtual-scroll-wrapper');
    expect((wrapperEl.element as HTMLElement).style.blockSize).toBe('4000px');
    const rows = wrapper.findAll('.virtual-scroll-item');
    expect(rows.length).toBeGreaterThan(0);
    expect(rows[ 0 ]!.attributes('style')).toContain('translateY(0px)');
    expect(rows[ 0 ]!.text()).toContain('Item 0|40|0');
    expect((rows[ 0 ]!.element as HTMLElement).style.blockSize).toBe('40px');

    // Scrolling the host element moves the rendered window.
    const host = root.element as HTMLElement;
    host.scrollTop = 400;
    host.dispatchEvent(new Event('scroll'));
    await nextTick();
    expect(wrapper.find('.cell').text()).toContain('Item 10|');

    const exposed = wrapper.vm as unknown as ExposedList;
    expect(exposed.totalSize).toBe(4000);
    expect(exposed.scrollOffset).toBe(400);
    expect(exposed.range.start).toBeGreaterThan(0);
    exposed.scrollToIndex(3, { align: 'start' });
    await nextTick();
    expect(host.scrollTop).toBe(120);
    exposed.scrollToOffset(200, { behavior: 'auto' });
    await nextTick();
    expect(host.scrollTop).toBe(200);
    exposed.refresh();
    expect(exposed.scrollOffset).toBe(200);
  });

  it('renders horizontal lists with inline transforms and the default slot', async () => {
    setupMocks();
    const wrapper = mountList({
      items: [ 'alpha', 'beta', 'gamma' ],
      itemSize: 50,
      direction: 'horizontal',
    });
    await nextTick();
    await nextTick();
    await nextTick();

    const root = wrapper.find('.virtual-scroll-container');
    expect(root.classes()).toContain('virtual-scroll--horizontal');
    const wrapperEl = wrapper.find('.virtual-scroll-wrapper').element as HTMLElement;
    expect(wrapperEl.style.inlineSize).toBe('150px');
    expect(wrapperEl.style.blockSize).toBe('100%');
    const rows = wrapper.findAll('.virtual-scroll-item');
    expect(rows).toHaveLength(3);
    expect(rows[ 0 ]!.text()).toBe('alpha');
    expect((rows[ 0 ]!.element as HTMLElement).style.inlineSize).toBe('50px');
    expect((rows[ 0 ]!.element as HTMLElement).style.transform).toBe('translateX(0px)');
    expect((rows[ 1 ]!.element as HTMLElement).style.transform).toBe('translateX(50px)');
  });

  it('supports dynamic item sizes with a function', async () => {
    setupMocks();
    const wrapper = mountList({
      items: [ 'a', 'b', 'c' ],
      itemSize: (_item: string, index: number) => 30 + index * 10,
    });
    await nextTick();
    await nextTick();
    await nextTick();

    const rows = wrapper.findAll('.virtual-scroll-item');
    expect(rows).toHaveLength(3);
    expect((rows[ 0 ]!.element as HTMLElement).style.blockSize).toBe('30px');
    expect((rows[ 1 ]!.element as HTMLElement).style.blockSize).toBe('40px');
    expect((rows[ 2 ]!.element as HTMLElement).style.transform).toBe('translateY(70px)');
    expect((wrapper.vm as unknown as ExposedList).totalSize).toBe(120);
  });
});
