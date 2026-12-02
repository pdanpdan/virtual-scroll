import type { ItemSlotProps, ScrollbarSlotProps, ScrollDetails, VirtualScrollInstance } from '../../src/types';
import type { DefineComponent } from 'vue';

import { displayToVirtual, virtualToDisplay } from '@pdanpdan/virtual-scroll-core/internal';
/* global ScrollToOptions, ResizeObserverCallback */
import { mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { h, nextTick, ref } from 'vue';

import VirtualScroll from '../../src/components/VirtualScroll.vue';
import { attachToBody } from '../test-helper';

// --- Mocks ---

Object.defineProperty(HTMLElement.prototype, 'clientHeight', { configurable: true, value: 500 });
Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, value: 500 });
Object.defineProperty(HTMLElement.prototype, 'offsetWidth', { configurable: true, value: 500 });
Object.defineProperty(HTMLElement.prototype, 'offsetHeight', { configurable: true, value: 500 });

HTMLElement.prototype.scrollTo = function (this: HTMLElement, options?: number | ScrollToOptions, y?: number) {
  if (typeof options === 'object') {
    if (options.top !== undefined) {
      Object.defineProperty(this, 'scrollTop', { configurable: true, value: options.top, writable: true });
    }
    if (options.left !== undefined) {
      Object.defineProperty(this, 'scrollLeft', { configurable: true, value: options.left, writable: true });
    }
  } else if (typeof options === 'number' && typeof y === 'number') {
    Object.defineProperty(this, 'scrollLeft', { configurable: true, value: options, writable: true });
    Object.defineProperty(this, 'scrollTop', { configurable: true, value: y, writable: true });
  }
  this.dispatchEvent(new (this.ownerDocument?.defaultView?.Event || Event)('scroll'));
};

HTMLElement.prototype.setPointerCapture = vi.fn();
HTMLElement.prototype.releasePointerCapture = vi.fn();

interface ResizeObserverMock extends ResizeObserver {
  callback: ResizeObserverCallback;
  targets: Set<Element>;
}

const observers: ResizeObserverMock[] = [];
globalThis.ResizeObserver = class ResizeObserver {
  callback: ResizeObserverCallback;
  targets = new Set<Element>();
  constructor(callback: ResizeObserverCallback) {
    this.callback = callback;
    observers.push(this as unknown as ResizeObserverMock);
  }

  observe(el: Element) {
    this.targets.add(el);
  }

  unobserve(el: Element) {
    this.targets.delete(el);
  }

  disconnect() {
    this.targets.clear();
  }
} as unknown as typeof ResizeObserver;

function triggerResize(el: Element, width: number, height: number, useBorderBox = true) {
  const obs = observers.find((o) => o.targets.has(el));
  if (obs) {
    obs.callback([
      {
        ...(useBorderBox
          ? {
            borderBoxSize: [
              { blockSize: height, inlineSize: width },
            ],
          }
          : {}),
        contentRect: {
          bottom: height,
          height,
          left: 0,
          right: width,
          toJSON: () => '',
          top: 0,
          width,
          x: 0,
          y: 0,
        },
        target: el,
      } as unknown as ResizeObserverEntry,
    ], obs);
  }
}

// Mock window.scrollTo
globalThis.window.scrollTo = vi.fn().mockImplementation((options) => {
  if (options.left !== undefined) {
    Object.defineProperty(window, 'scrollX', { configurable: true, value: options.left, writable: true });
  }
  if (options.top !== undefined) {
    Object.defineProperty(window, 'scrollY', { configurable: true, value: options.top, writable: true });
  }
  document.dispatchEvent(new Event('scroll'));
});

HTMLElement.prototype.scrollTo = vi.fn().mockImplementation(function (this: HTMLElement, options: ScrollToOptions) {
  if (options.left !== undefined) {
    this.scrollLeft = options.left;
  }
  if (options.top !== undefined) {
    this.scrollTop = options.top;
  }
  this.dispatchEvent(new Event('scroll'));
});

// --- Tests ---

interface MockItem {
  id: number;
  label: string;
}

describe('virtualScroll', () => {
  const mockItems: MockItem[] = Array.from({ length: 100 }, (_, i) => ({ id: i, label: `Item ${ i }` }));

  describe('semantic list tags', () => {
    it('renders custom wrapper and item tags as a semantic list', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          items: mockItems.slice(0, 10),
          itemSize: 50,
          wrapperTag: 'ul',
          itemTag: 'li',
        },
      });
      await nextTick();
      await nextTick();
      const wrapperEl = wrapper.find('.virtual-scroll-wrapper');
      expect(wrapperEl.element.tagName).toBe('UL');
      const items = wrapper.findAll('.virtual-scroll-item');
      expect(items.length).toBeGreaterThan(0);
      expect(items[ 0 ]!.element.tagName).toBe('LI');
      wrapper.unmount();
    });

    it('renders a custom root container tag', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          items: mockItems.slice(0, 5),
          itemSize: 50,
          containerTag: 'main',
        },
      });
      await nextTick();
      expect(wrapper.find('.virtual-scroll-container').element.tagName).toBe('MAIN');
      wrapper.unmount();
    });

    it('renders custom header and footer tags', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          items: mockItems.slice(0, 5),
          itemSize: 50,
          headerTag: 'header',
          footerTag: 'footer',
        },
        slots: {
          header: '<div class="h">HEADER</div>',
          footer: '<div class="f">FOOTER</div>',
        },
      });
      await nextTick();
      expect(wrapper.find('.virtual-scroll-header').element.tagName).toBe('HEADER');
      expect(wrapper.find('.virtual-scroll-footer').element.tagName).toBe('FOOTER');
      wrapper.unmount();
    });
  });

  describe('aria breadth', () => {
    it('exposes column count when grid columns are configured', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          items: mockItems.slice(0, 10),
          direction: 'both',
          columnCount: 3,
        },
      });
      await nextTick();
      const wrapperEl = wrapper.find('.virtual-scroll-wrapper');
      expect(wrapperEl.attributes('aria-colcount')).toBe('3');
      expect(wrapperEl.attributes('aria-rowcount')).toBe('10');
      wrapper.unmount();

      const plain = mount(VirtualScroll, {
        props: {
          items: mockItems.slice(0, 10),
          direction: 'both',
        },
      });
      await nextTick();
      expect(plain.find('.virtual-scroll-wrapper').attributes('aria-colcount')).toBeUndefined();
      plain.unmount();
    });
  });

  beforeEach(() => {
    Object.defineProperty(window, 'scrollX', { configurable: true, value: 0, writable: true });
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 0, writable: true });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 500 });
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 500 });
    vi.useFakeTimers({
      toFake: [ 'requestAnimationFrame' ],
    });
  });

  afterEach(() => {
    observers.length = 0;
    vi.clearAllMocks();
    vi.useRealTimers();
  });

  describe('core rendering & lifecycle', () => {
    it('renders the visible items', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          itemSize: 50,
          items: mockItems,
        },
        slots: {
          item: (props: ItemSlotProps) => {
            const { index, item } = props as ItemSlotProps<MockItem>;
            return h('div', { class: 'item' }, `${ index }: ${ item.label }`);
          },
        },
      });

      await nextTick();

      const items = wrapper.findAll('.item');
      expect(items.length).toBe(15);
      expect(items[ 0 ]?.text()).toBe('0: Item 0');
      expect(items[ 14 ]?.text()).toBe('14: Item 14');
    });

    it('updates when items change', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          itemSize: 50,
          items: mockItems.slice(0, 5),
        },
      });
      await nextTick();
      expect(wrapper.findAll('.virtual-scroll-item').length).toBe(5);

      await wrapper.setProps({
        items: mockItems.slice(0, 10),
      });
      await nextTick();
      expect(wrapper.findAll('.virtual-scroll-item').length).toBe(10);
    });

    it('supports horizontal direction', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          direction: 'horizontal',
          itemSize: 100,
          items: mockItems,
        },
      });
      await nextTick();
      const container = wrapper.find('.virtual-scroll-container');
      expect(container.classes()).toContain('virtual-scroll--horizontal');
      expect((wrapper.find('.virtual-scroll-wrapper').element as HTMLElement).style.inlineSize).toBe('10000px');

      // 500px / 100px = 5 visible
      // + 5 bufferAfter = 10 total
      expect(wrapper.findAll('.virtual-scroll-item').length).toBe(10);
    });

    it('supports grid mode (both directions)', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          columnCount: 5,
          columnWidth: 100,
          direction: 'both',
          itemSize: 50,
          items: mockItems,
        },
      });
      await nextTick();
      const style = (wrapper.find('.virtual-scroll-wrapper').element as HTMLElement).style;
      expect(style.blockSize).toBe('5000px');
      expect(style.inlineSize).toBe('500px');

      // 500px / 50px = 10 visible rows
      // + 5 bufferAfter = 15 total rows
      expect(wrapper.findAll('.virtual-scroll-item').length).toBe(15);
    });

    it('works with window as container', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          container: window,
          itemSize: 50,
          items: mockItems,
        },
      });
      await nextTick();
      expect(wrapper.classes()).toContain('virtual-scroll--window');
    });

    it('unmounts cleanly', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          items: mockItems,
        },
      });
      await nextTick();
      expect(() => wrapper.unmount()).not.toThrow();
    });

    it('stops active smooth scroll via stopProgrammaticScroll', async () => {
      const wrapper = mount(VirtualScroll, {
        props: { itemSize: 50, items: mockItems },
      });
      await nextTick();
      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;

      vs.scrollToIndex(50, null, { behavior: 'smooth' });
      await nextTick();

      const posBefore = vs.scrollDetails.scrollOffset.y;
      vs.stopProgrammaticScroll();
      await nextTick();

      // Should not have moved significantly or at all from where it was stopped
      expect(vs.scrollDetails.scrollOffset.y).toBe(posBefore);
    });

    it('handles custom roles and orientation', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          items: mockItems,
          role: 'tree',
          direction: 'vertical',
        },
      });
      await nextTick();
      const wrapperEl = wrapper.find('.virtual-scroll-wrapper');
      expect(wrapperEl.attributes('aria-orientation')).toBe('vertical');

      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      expect(vs.getItemAriaProps(0).role).toBe('treeitem');

      await wrapper.setProps({ role: 'listbox' });
      expect(vs.getItemAriaProps(0).role).toBe('option');

      await wrapper.setProps({ role: 'menu' });
      expect(vs.getItemAriaProps(0).role).toBe('menuitem');
    });

    it('handles presentation role for items by falling back to internal role', async () => {
      const wrapper = mount(VirtualScroll, {
        props: { items: mockItems, itemRole: 'presentation' },
      });
      await nextTick();
      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      expect(vs.getItemAriaProps(0).role).toBe('listitem');
    });

    it('provides correct ARIA attributes for hierarchical structures like tree', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          items: mockItems,
          role: 'tree',
        },
      });
      await nextTick();
      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      expect(vs.getItemAriaProps(0).role).toBe('treeitem');
    });

    it('provides correct ARIA attributes for lists and menus', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          items: mockItems,
          itemRole: 'menuitem',
        },
      });

      await nextTick();
      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      const aria = vs.getItemAriaProps(0);

      expect(aria.role).toBe('menuitem');
      expect(aria[ 'aria-posinset' ]).toBe(1);
      expect(aria[ 'aria-setsize' ]).toBe(100);
    });

    it('falls back to gridcell role for cells by default in grid mode', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          items: mockItems,
          direction: 'both',
          columnCount: 5,
        },
      });

      await nextTick();
      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      expect(vs.getCellAriaProps(0).role).toBe('gridcell');
    });

    it('returns empty ARIA props for cells when no cell role is defined', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          items: mockItems,
          direction: 'vertical', // no grid, no table -> no cell role
        },
      });
      await nextTick();
      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      expect(vs.getCellAriaProps(0)).toEqual({});
    });

    it('does not advertise an unlabelled focusable container as a region', async () => {
      const wrapper = mount(VirtualScroll, {
        props: { items: mockItems },
      });

      await nextTick();
      const container = wrapper.find('.virtual-scroll-container');
      expect(container.attributes('tabindex')).toBe('0');
      // `role="none"` is ignored on a focusable element; the container carries no role at all
      // until it is given an accessible name.
      expect(container.attributes('role')).toBeUndefined();

      wrapper.unmount();
    });

    it('renders debug info when debug prop is true', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          items: mockItems,
          debug: true,
        },
      });

      await nextTick();
      expect(wrapper.find('.virtual-scroll-debug-info').exists()).toBe(true);
      wrapper.unmount();
    });

    it('provides correct ARIA props in grid mode', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          items: mockItems,
          direction: 'both',
          columnCount: 5,
          ariaLabel: 'Virtual Grid',
        },
      });

      await nextTick();
      const container = wrapper.find('.virtual-scroll-container');
      expect(container.attributes('role')).toBe('region');
      expect(container.attributes('aria-label')).toBe('Virtual Grid');

      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      const cellAria = vs.getCellAriaProps(2);
      expect(cellAria.role).toBe('gridcell');
      expect(cellAria[ 'aria-colindex' ]).toBe(3);

      wrapper.unmount();
    });

    it('covers itemRole override and presentation fallback', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          items: mockItems,
          itemRole: 'menuitem',
        },
      });
      await nextTick();
      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      expect(vs.getItemAriaProps(0).role).toBe('menuitem');

      await wrapper.setProps({ itemRole: 'presentation' });
      expect(vs.getItemAriaProps(0).role).toBe('listitem');

      wrapper.unmount();
    });

    it('refreshes safely with no items', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          items: [],
          itemSize: 50,
        },
      });
      await nextTick();

      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      expect(() => vs.refresh()).not.toThrow();
      await nextTick();
      expect(wrapper.findAll('.virtual-scroll-item').length).toBe(0);
      wrapper.unmount();
    });
  });

  describe('scrolling interaction', () => {
    it('scrolls and updates visible items', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          itemSize: 50,
          items: mockItems,
        },
        slots: {
          item: (props: ItemSlotProps) => {
            const { item } = props as ItemSlotProps<MockItem>;
            return h('div', { class: 'item' }, item.label);
          },
        },
      });
      await nextTick();

      const container = wrapper.find('.virtual-scroll-container');
      const el = container.element as HTMLElement;

      Object.defineProperty(el, 'scrollTop', { value: 1000, writable: true });
      await container.trigger('scroll');
      await nextTick();
      await nextTick();

      expect(wrapper.text()).toContain('Item 20');
      expect(wrapper.text()).toContain('Item 15');

      const items = wrapper.findAll('.item');
      expect(items.length).toBeGreaterThanOrEqual(15);
      expect(items.length).toBeLessThanOrEqual(25);
    });

    it('defers the smooth rebase until the wrapper height catches up with measurements', async () => {
      // A scrollTo that clamps like a real browser: against the wrapper's current
      // inline height, which Vue updates one flush after the measurement lands.
      // (The default test mock writes the target unconditionally and cannot see
      // this bug: a rebase issued before the render flush gets clamped to the
      // stale max and the smooth scroll lands short.)
      const originalScrollTo = HTMLElement.prototype.scrollTo;
      HTMLElement.prototype.scrollTo = function (this: HTMLElement, options?: number | ScrollToOptions, y?: number) {
        if (typeof options === 'object' && options.top !== undefined) {
          const wrapperEl = this.querySelector('.virtual-scroll-wrapper') as HTMLElement | null;
          const max = wrapperEl
            ? Number.parseFloat(wrapperEl.style.blockSize) - 500
            : Number.POSITIVE_INFINITY;
          Object.defineProperty(this, 'scrollTop', {
            configurable: true,
            value: Math.min(options.top, max),
            writable: true,
          });
        } else if (typeof options === 'object' && options.left !== undefined) {
          Object.defineProperty(this, 'scrollLeft', { configurable: true, value: options.left, writable: true });
        } else if (typeof options === 'number' && typeof y === 'number') {
          Object.defineProperty(this, 'scrollLeft', { configurable: true, value: options, writable: true });
          Object.defineProperty(this, 'scrollTop', { configurable: true, value: y, writable: true });
        }
        this.dispatchEvent(new Event('scroll'));
      };

      try {
        const wrapper = mount(VirtualScroll, {
          props: {
            itemSize: 0,
            defaultItemSize: 40,
            items: mockItems,
          },
        });
        await nextTick();
        await nextTick();

        const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
        const container = wrapper.find('.virtual-scroll-container').element as HTMLElement;

        // Smoothly scroll to the last item while it is still estimated at 40px.
        vs.scrollToIndex(99, null, { align: 'end', behavior: 'smooth' });
        await nextTick();
        await nextTick();
        expect(container.scrollTop).toBeCloseTo(100 * 40 - 500, 0);

        // The target item measures 80px: the running smooth scroll must be
        // re-based only after the wrapper height is updated - otherwise the
        // browser would clamp it to the stale max and the scroll lands short.
        vs.updateItemSizes([
          { index: 99, inlineSize: 100, blockSize: 80 },
        ]);
        await nextTick();
        await nextTick();
        await nextTick();

        expect(container.scrollTop).toBeCloseTo(99 * 40 + 80 - 500, 0);
      } finally {
        HTMLElement.prototype.scrollTo = originalScrollTo;
      }
    });

    it('emits load event when reaching end', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          itemSize: 50,
          items: mockItems.slice(0, 20),
          loadDistance: 100,
        },
      });
      await nextTick();
      await nextTick();

      const container = wrapper.find('.virtual-scroll-container');
      const el = container.element as HTMLElement;

      expect(wrapper.emitted('load')).toBeUndefined();

      Object.defineProperty(el, 'scrollTop', { value: 450, writable: true });
      await container.trigger('scroll');
      await nextTick();
      await nextTick();

      expect(wrapper.emitted('load')).toBeDefined();
    });

    it('handles wheel when virtual scrollbars are inactive', async () => {
      const container = document.createElement('div');
      Object.defineProperty(container, 'clientHeight', { value: 500 });
      Object.defineProperty(container, 'scrollTop', { value: 0, writable: true, configurable: true });

      const wrapper = mount(VirtualScroll, {
        props: {
          items: mockItems,
          virtualScrollbar: false,
          container,
        },
      });
      await nextTick();
      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;

      // Start a programmatic scroll
      vs.scrollToIndex(5);
      expect(vs.scrollDetails.isProgrammaticScroll).toBe(true);

      // Trigger wheel event on the component root
      await wrapper.trigger('wheel', { deltaY: 100 });

      // Should stop programmatic scroll
      expect(vs.scrollDetails.isProgrammaticScroll).toBe(false);
    });

    it('should not enter a loop when scrolling to end with dynamic items', async () => {
      const items = Array.from({ length: 200 }, (_, i) => ({ id: i }));
      const wrapper = mount(VirtualScroll, {
        props: {
          items,
          itemSize: 0, // dynamic
          defaultItemSize: 40,
        },
      });

      await nextTick();
      await nextTick();

      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;

      // Press End
      await wrapper.trigger('keydown', { key: 'End' });

      // Wait for multiple ticks to let the correction logic work
      for (let i = 0; i < 5; i++) {
        await nextTick();
      }

      // Simulate items being measured differently than estimated
      const rendered = wrapper.findAll('.virtual-scroll-item');
      for (const item of rendered) {
        const idx = Number(item.attributes('data-index'));
        if (idx >= 90) {
          triggerResize(item.element, 500, 50); // 50 instead of 40
        }
      }

      // Wait for corrections
      for (let i = 0; i < 5; i++) {
        await nextTick();
      }

      const details = vs.scrollDetails;
      // End scrolls to the end as calculated at keydown (200 * 40 - 500 viewport);
      // later measurements re-clamp but must not push the position further.
      expect(details.scrollOffset.y).toBe(7500);

      const scrollToIndexSpy = vi.spyOn(vs, 'scrollToIndex');

      await nextTick();
      await nextTick();
      // Should not be calling scrollToIndex anymore
      expect(scrollToIndexSpy).not.toHaveBeenCalled();
    });
  });

  describe('keyboard navigation', () => {
    it('responds to home and end keys in vertical mode', async () => {
      const wrapper = mount(VirtualScroll, {
        props: { itemSize: 50, items: mockItems },
      });
      await nextTick();
      const container = wrapper.find('.virtual-scroll-container');

      await container.trigger('keydown', { key: 'End' });
      await nextTick();
      expect((wrapper.vm as { scrollDetails: ScrollDetails<MockItem>; }).scrollDetails.scrollOffset.y).toBe(4500);

      await container.trigger('keydown', { key: 'Home' });
      await nextTick();
      expect((wrapper.vm as { scrollDetails: ScrollDetails<MockItem>; }).scrollDetails.scrollOffset.y).toBe(0);
    });

    it('tracks an active item for roles that publish an active descendant', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          itemSize: 50,
          items: mockItems,
          role: 'listbox',
          ariaLabel: 'Options',
        },
        slots: { item: '<div class="row">row</div>' },
      });
      await nextTick();
      await nextTick();

      const container = wrapper.find('.virtual-scroll-container');
      const wrapperEl = wrapper.find('.virtual-scroll-wrapper');
      const vm = wrapper.vm as unknown as { activeIndex: number; scrollDetails: { scrollOffset: { y: number; }; }; };

      // Nothing is active until the keyboard is used.
      expect(wrapperEl.attributes('aria-activedescendant')).toBeUndefined();

      await container.trigger('keydown', { key: 'ArrowDown' });
      await nextTick();

      expect(vm.activeIndex).toBe(0);
      // The announcement element is created on demand and lives in the container.
      expect(container.find('.virtual-scroll-live-region').text()).toBe(`Item 1 of ${ mockItems.length }`);
      const containerId = container.attributes('id');
      expect(wrapperEl.attributes('aria-activedescendant')).toBe(`${ containerId }-item-0`);

      // The first arrow only activates the visible item: nothing scrolls.
      expect(vm.scrollDetails.scrollOffset.y).toBe(0);
      const activeItem = wrapper.find('.virtual-scroll--active');
      expect(activeItem.attributes('id')).toBe(`${ containerId }-item-0`);

      await container.trigger('keydown', { key: 'ArrowDown' });
      await nextTick();
      expect(vm.activeIndex).toBe(1);

      await container.trigger('keydown', { key: 'Enter' });
      expect(wrapper.emitted('itemActivate')).toEqual([
        [ 1, mockItems[ 1 ] ],
      ]);

      // Clicking into the content can move the active item without scrolling.
      (wrapper.vm as unknown as { setActiveIndex: (index: number | null) => void; }).setActiveIndex(4);
      await nextTick();
      expect(vm.activeIndex).toBe(4);

      wrapper.unmount();
    });

    it('clears the active descendant when the active item leaves the rendered window', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          itemSize: 50,
          items: mockItems,
          role: 'listbox',
          ariaLabel: 'Options',
        },
        slots: { item: '<div class="row">row</div>' },
      });
      await nextTick();
      await nextTick();

      const container = wrapper.find('.virtual-scroll-container');
      const wrapperEl = wrapper.find('.virtual-scroll-wrapper');
      const vm = wrapper.vm as unknown as {
        activeIndex: number;
        setActiveIndex: (index: number | null) => void;
      };

      vm.setActiveIndex(0);
      await nextTick();
      expect(wrapperEl.attributes('aria-activedescendant')).toBe(`${ container.attributes('id') }-item-0`);

      (container.element as HTMLElement).scrollTop = 2000;
      await container.trigger('scroll');
      await nextTick();

      // The item stays active in the data, but its element is gone.
      expect(vm.activeIndex).toBe(0);
      expect(wrapperEl.attributes('aria-activedescendant')).toBeUndefined();
      wrapper.unmount();
    });

    it('returns focus to the container when a focused row unmounts', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          itemSize: 50,
          items: mockItems,
          role: 'listbox',
          ariaLabel: 'Options',
        },
        slots: {
          item: () => h('div', [
            h('input', { class: 'row-input' }),
          ]),
        },
      });
      document.body.appendChild(wrapper.element);
      await nextTick();
      await nextTick();

      // Activate the first row with the keyboard, then focus its control.
      const container = wrapper.find('.virtual-scroll-container').element as HTMLElement;
      container.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
      await nextTick();

      const input = wrapper.find('.virtual-scroll-item[data-index="0"] input').element as HTMLInputElement;
      input.focus();
      expect(document.activeElement).toBe(input);

      container.scrollTop = 2000;
      container.dispatchEvent(new Event('scroll'));
      await nextTick();
      await nextTick();
      await nextTick();

      expect(wrapper.find('.virtual-scroll-item[data-index="0"]').exists()).toBe(false);
      expect(document.activeElement).toBe(container);
      // The roving model continues from the row that held focus.
      expect((wrapper.vm as unknown as { activeIndex: number; }).activeIndex).toBe(0);
      wrapper.unmount();
      wrapper.element.remove();
    });

    it('does not take focus from another control when a focused row unmounts', async () => {
      const outside = document.createElement('button');
      document.body.appendChild(outside);

      const wrapper = mount(VirtualScroll, {
        props: { itemSize: 50, items: mockItems },
        slots: {
          item: () => h('div', [
            h('input', { class: 'row-input' }),
          ]),
        },
      });
      document.body.appendChild(wrapper.element);
      await nextTick();
      await nextTick();

      const input = wrapper.find('.virtual-scroll-item[data-index="0"] input').element as HTMLInputElement;
      input.focus();
      outside.focus();

      const container = wrapper.find('.virtual-scroll-container').element as HTMLElement;
      container.scrollTop = 2000;
      container.dispatchEvent(new Event('scroll'));
      await nextTick();
      await nextTick();
      await nextTick();

      expect(document.activeElement).toBe(outside);
      wrapper.unmount();
      wrapper.element.remove();
      outside.remove();
    });

    it('ignores focus that is not inside a row', async () => {
      const wrapper = mount(VirtualScroll, {
        props: { itemSize: 50, items: mockItems },
      });
      document.body.appendChild(wrapper.element);
      await nextTick();
      await nextTick();

      const container = wrapper.find('.virtual-scroll-container').element as HTMLElement;
      container.focus();
      // jsdom does not dispatch focusin for a container; the event itself is the
      // supported path in browsers.
      container.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
      expect(document.activeElement).toBe(container);

      container.scrollTop = 500;
      container.dispatchEvent(new Event('scroll'));
      await nextTick();
      await nextTick();

      expect(document.activeElement).toBe(container);
      wrapper.unmount();
      wrapper.element.remove();
    });

    it('ignores a nested element whose data-index is not a number', async () => {
      const wrapper = mount(VirtualScroll, {
        props: { itemSize: 50, items: mockItems },
        slots: {
          item: () => h('div', [
            h('input', { class: 'row-input' }),
          ]),
        },
      });
      document.body.appendChild(wrapper.element);
      await nextTick();
      await nextTick();

      const row = wrapper.find('.virtual-scroll-item[data-index="0"]').element;
      const nested = document.createElement('div');
      nested.dataset.index = 'not-a-number';
      row.appendChild(nested);
      nested.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));

      const container = wrapper.find('.virtual-scroll-container').element as HTMLElement;
      container.scrollTop = 2000;
      container.dispatchEvent(new Event('scroll'));
      await nextTick();
      await nextTick();

      expect(document.activeElement).toBe(document.body);
      wrapper.unmount();
      wrapper.element.remove();
    });

    it('leaves focus alone when no row control had focus', async () => {
      const wrapper = mount(VirtualScroll, {
        props: { itemSize: 50, items: mockItems },
      });
      await nextTick();
      await nextTick();

      const container = wrapper.find('.virtual-scroll-container').element as HTMLElement;
      container.scrollTop = 1000;
      container.dispatchEvent(new Event('scroll'));
      await nextTick();
      await nextTick();

      expect(document.activeElement).toBe(document.body);
      wrapper.unmount();
    });

    it('restores focus without activating an item in viewport mode', async () => {
      const wrapper = mount(VirtualScroll, {
        props: { itemSize: 50, items: mockItems },
        slots: {
          item: () => h('div', [
            h('input', { class: 'row-input' }),
          ]),
        },
      });
      document.body.appendChild(wrapper.element);
      await nextTick();
      await nextTick();

      const input = wrapper.find('.virtual-scroll-item[data-index="0"] input').element as HTMLInputElement;
      input.focus();

      const container = wrapper.find('.virtual-scroll-container').element as HTMLElement;
      container.scrollTop = 2000;
      container.dispatchEvent(new Event('scroll'));
      await nextTick();
      await nextTick();
      await nextTick();

      expect(document.activeElement).toBe(container);
      expect((wrapper.vm as unknown as { activeIndex: number; }).activeIndex).toBe(-1);
      wrapper.unmount();
      wrapper.element.remove();
    });

    it('does not restore focus after the component unmounts', async () => {
      const wrapper = mount(VirtualScroll, {
        props: { itemSize: 50, items: mockItems },
        slots: {
          item: () => h('div', [
            h('input', { class: 'row-input' }),
          ]),
        },
      });
      document.body.appendChild(wrapper.element);
      await nextTick();
      await nextTick();

      const input = wrapper.find('.virtual-scroll-item[data-index="0"] input').element as HTMLInputElement;
      input.focus();

      const container = wrapper.find('.virtual-scroll-container').element as HTMLElement;
      container.scrollTop = 2000;
      container.dispatchEvent(new Event('scroll'));

      wrapper.unmount();
      wrapper.element.remove();
      await nextTick();
      await nextTick();

      expect(document.activeElement).toBe(document.body);
    });

    it('tracks an active item when asked for the item model on a plain list', async () => {
      const wrapper = mount(VirtualScroll, {
        props: { itemSize: 50, items: mockItems, keyboardActivation: 'item' },
      });
      await nextTick();

      await wrapper.find('.virtual-scroll-container').trigger('keydown', { key: 'ArrowDown' });
      await nextTick();

      expect((wrapper.vm as unknown as { activeIndex: number; }).activeIndex).toBe(0);
      wrapper.unmount();
    });

    it('keeps the item model off when the viewport model is requested', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          itemSize: 50,
          items: mockItems,
          role: 'listbox',
          keyboardActivation: 'viewport',
        },
      });
      await nextTick();

      await wrapper.find('.virtual-scroll-container').trigger('keydown', { key: 'ArrowDown' });
      await nextTick();

      expect((wrapper.vm as unknown as { activeIndex: number; }).activeIndex).toBe(-1);
      expect(wrapper.find('.virtual-scroll-wrapper').attributes('aria-activedescendant')).toBeUndefined();
      wrapper.unmount();
    });

    it('end key lands past the virtual end when a loading slot is rendered', async () => {
      const wrapper = mount(VirtualScroll, {
        props: { itemSize: 50, items: mockItems },
        slots: {
          loading: '<div class="test-loading-slot">Loading</div>',
        },
      });
      await nextTick();
      const loadingEl = wrapper.find('.virtual-scroll-loading').element;
      Object.defineProperty(loadingEl, 'offsetHeight', { configurable: true, value: 56 });

      await wrapper.find('.virtual-scroll-container').trigger('keydown', { key: 'End' });
      await nextTick();
      await nextTick();
      expect((wrapper.vm as { scrollDetails: ScrollDetails<MockItem>; }).scrollDetails.scrollOffset.y).toBe(4556);
      wrapper.unmount();
    });

    it('responds to arrows in vertical mode', async () => {
      const wrapper = mount(VirtualScroll, {
        props: { itemSize: 50, items: mockItems },
      });
      await nextTick();
      const container = wrapper.find('.virtual-scroll-container');

      await container.trigger('keydown', { key: 'ArrowDown' });
      await nextTick();
      expect((wrapper.vm as { scrollDetails: ScrollDetails<MockItem>; }).scrollDetails.scrollOffset.y).toBe(50);

      await container.trigger('keydown', { key: 'ArrowUp' });
      await nextTick();
      expect((wrapper.vm as { scrollDetails: ScrollDetails<MockItem>; }).scrollDetails.scrollOffset.y).toBe(0);
    });

    it('responds correctly to arrows in rtl mode', async () => {
      const container = document.createElement('div');
      container.setAttribute('dir', 'rtl');
      Object.defineProperty(container, 'clientWidth', { configurable: true, value: 500 });
      container.scrollTo = vi.fn().mockImplementation((options) => {
        if (options.left !== undefined) {
          Object.defineProperty(container, 'scrollLeft', { configurable: true, value: options.left, writable: true });
        }
        container.dispatchEvent(new Event('scroll'));
      });

      const styleSpy = vi.spyOn(window, 'getComputedStyle').mockImplementation((el) => {
        if (el === container) {
          return { direction: 'rtl' } as CSSStyleDeclaration;
        }
        return { direction: 'ltr' } as CSSStyleDeclaration;
      });

      const wrapper = mount(VirtualScroll, {
        props: {
          container,
          direction: 'horizontal',
          itemSize: 100,
          items: mockItems,
        },
      });

      await nextTick();
      await nextTick();

      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      vs.updateDirection();
      await nextTick();
      expect(vs.isRtl).toBe(true);

      const vsContainer = wrapper.find('.virtual-scroll-container');

      await vsContainer.trigger('keydown', { key: 'ArrowLeft' });
      await nextTick();
      await nextTick();
      expect(vs.scrollDetails.scrollOffset.x).toBeCloseTo(100, 0);

      await vsContainer.trigger('keydown', { key: 'ArrowRight' });
      await nextTick();
      await nextTick();
      expect(vs.scrollDetails.scrollOffset.x).toBeCloseTo(0, 0);

      styleSpy.mockRestore();
    });

    it('aligns partially visible items correctly with arrows in rtl mode', async () => {
      const container = document.createElement('div');
      container.setAttribute('dir', 'rtl');
      Object.defineProperty(container, 'clientWidth', { configurable: true, value: 500 });
      container.scrollTo = vi.fn().mockImplementation((options) => {
        if (options.left !== undefined) {
          Object.defineProperty(container, 'scrollLeft', { configurable: true, value: options.left, writable: true });
        }
        container.dispatchEvent(new Event('scroll'));
      });

      const styleSpy = vi.spyOn(window, 'getComputedStyle').mockImplementation((el) => {
        if (el === container) {
          return { direction: 'rtl' } as CSSStyleDeclaration;
        }
        return { direction: 'ltr' } as CSSStyleDeclaration;
      });

      const wrapper = mount(VirtualScroll, {
        props: {
          container,
          direction: 'horizontal',
          itemSize: 100,
          items: mockItems,
        },
      });

      await nextTick();
      await nextTick();

      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      vs.updateDirection();
      await nextTick();

      vs.scrollToOffset(50, null);
      await nextTick();
      await nextTick();

      const vsContainer = wrapper.find('.virtual-scroll-container');

      await vsContainer.trigger('keydown', { key: 'ArrowRight' });
      await nextTick();
      await nextTick();
      expect(vs.scrollDetails.scrollOffset.x).toBeCloseTo(0, 0);

      await wrapper.setProps({ itemSize: 150 });
      await nextTick();
      await nextTick();

      expect(vs.scrollDetails.currentEndIndex).toBe(3);

      await vsContainer.trigger('keydown', { key: 'ArrowLeft' });
      await nextTick();
      await nextTick();
      expect(vs.scrollDetails.scrollOffset.x).toBeCloseTo(100, 0);

      styleSpy.mockRestore();
    });

    it('scrolls to next item with arrowleft when current item is already at the left edge (rtl)', async () => {
      const container = document.createElement('div');
      container.setAttribute('dir', 'rtl');
      Object.defineProperty(container, 'clientWidth', { configurable: true, value: 500 });
      container.scrollTo = vi.fn().mockImplementation((options) => {
        if (options.left !== undefined) {
          Object.defineProperty(container, 'scrollLeft', { configurable: true, value: options.left, writable: true });
        }
        container.dispatchEvent(new Event('scroll'));
      });

      const styleSpy = vi.spyOn(window, 'getComputedStyle').mockImplementation((el) => {
        if (el === container) {
          return { direction: 'rtl' } as CSSStyleDeclaration;
        }
        return { direction: 'ltr' } as CSSStyleDeclaration;
      });

      const wrapper = mount(VirtualScroll, {
        props: {
          container,
          direction: 'horizontal',
          itemSize: 100,
          items: mockItems,
        },
      });

      await nextTick();
      await nextTick();

      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      vs.updateDirection();
      await nextTick();

      vs.scrollToIndex(null, 4, { align: 'end', behavior: 'auto' });
      await nextTick();
      await nextTick();

      expect(vs.scrollDetails.currentEndColIndex).toBe(4);
      expect(vs.scrollDetails.scrollOffset.x).toBe(0);

      const containerEl = wrapper.find('.virtual-scroll-container');
      await containerEl.trigger('keydown', { key: 'ArrowLeft' });
      await nextTick();
      await nextTick();

      expect(vs.scrollDetails.scrollOffset.x).toBe(100);
      styleSpy.mockRestore();
    });

    it('scrolls to previous item with arrowup when current item is already at the top', async () => {
      const wrapper = mount(VirtualScroll, {
        props: { itemSize: 50, items: mockItems },
      });
      await nextTick();
      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;

      vs.scrollToIndex(2, null, { align: 'start', behavior: 'auto' });
      await nextTick();
      await nextTick();

      expect(vs.scrollDetails.scrollOffset.y).toBe(100);

      const container = wrapper.find('.virtual-scroll-container');
      await container.trigger('keydown', { key: 'ArrowUp' });
      await nextTick();
      await nextTick();

      expect(vs.scrollDetails.scrollOffset.y).toBe(50);
    });

    it('scrolls to next item with arrowright when current item is already at the right edge (ltr)', async () => {
      const wrapper = mount(VirtualScroll, {
        props: { direction: 'horizontal', itemSize: 100, items: mockItems },
      });
      await nextTick();
      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;

      vs.scrollToIndex(4, null, { align: 'end', behavior: 'auto' });
      await nextTick();
      await nextTick();

      expect(vs.scrollDetails.currentEndIndex).toBe(4);
      expect(vs.scrollDetails.scrollOffset.x).toBe(0);

      const container = wrapper.find('.virtual-scroll-container');
      await container.trigger('keydown', { key: 'ArrowRight' });
      await nextTick();
      await nextTick();

      expect(vs.scrollDetails.scrollOffset.x).toBe(100);
    });

    it('scrolls to next item with arrowdown when current item is already at the bottom edge', async () => {
      const wrapper = mount(VirtualScroll, {
        props: { itemSize: 50, items: mockItems },
      });
      await nextTick();
      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;

      vs.scrollToIndex(9, null, { align: 'end', behavior: 'auto' });
      await nextTick();
      await nextTick();

      expect(vs.scrollDetails.currentEndIndex).toBe(9);
      expect(vs.scrollDetails.scrollOffset.y).toBe(0);

      const container = wrapper.find('.virtual-scroll-container');
      await container.trigger('keydown', { key: 'ArrowDown' });
      await nextTick();
      await nextTick();

      expect(vs.scrollDetails.scrollOffset.y).toBe(50);
    });

    it('does not scroll with arrowdown when already at the very last item', async () => {
      const wrapper = mount(VirtualScroll, {
        props: { itemSize: 50, items: mockItems },
      });
      await nextTick();
      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;

      vs.scrollToOffset(null, 4500, { behavior: 'auto' });
      await nextTick();
      await nextTick();

      expect(vs.scrollDetails.currentEndIndex).toBe(99);
      expect(vs.scrollDetails.scrollOffset.y).toBe(4500);

      const container = wrapper.find('.virtual-scroll-container');
      await container.trigger('keydown', { key: 'ArrowDown' });
      await nextTick();
      await nextTick();

      expect(vs.scrollDetails.scrollOffset.y).toBe(4500);
    });

    it('does not scroll with arrowright when already at the very last item (horizontal ltr)', async () => {
      const wrapper = mount(VirtualScroll, {
        props: { direction: 'horizontal', itemSize: 100, items: mockItems },
      });
      await nextTick();
      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;

      vs.scrollToOffset(9500, null, { behavior: 'auto' });
      await nextTick();
      await nextTick();

      expect(vs.scrollDetails.currentEndColIndex).toBe(99);
      expect(vs.scrollDetails.scrollOffset.x).toBe(9500);

      const container = wrapper.find('.virtual-scroll-container');
      await container.trigger('keydown', { key: 'ArrowRight' });
      await nextTick();
      await nextTick();

      expect(vs.scrollDetails.scrollOffset.x).toBe(9500);
    });

    it('does not scroll with arrowleft when already at the very last item (horizontal rtl)', async () => {
      const styleSpy = vi.spyOn(window, 'getComputedStyle').mockReturnValue({
        direction: 'rtl',
      } as CSSStyleDeclaration);

      const wrapper = mount(VirtualScroll, {
        props: { direction: 'horizontal', itemSize: 100, items: mockItems },
      });
      await nextTick();
      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;

      vs.scrollToOffset(9500, null, { behavior: 'auto' });
      await nextTick();
      await nextTick();

      expect(vs.scrollDetails.currentEndColIndex).toBe(99);
      expect(vs.scrollDetails.scrollOffset.x).toBe(9500);

      const container = wrapper.find('.virtual-scroll-container');
      await container.trigger('keydown', { key: 'ArrowLeft' });
      await nextTick();
      await nextTick();

      expect(vs.scrollDetails.scrollOffset.x).toBe(9500);
      styleSpy.mockRestore();
    });

    it('responds to pageup and pagedown in vertical mode', async () => {
      const wrapper = mount(VirtualScroll, {
        props: { itemSize: 50, items: mockItems },
      });
      await nextTick();
      const container = wrapper.find('.virtual-scroll-container');

      await container.trigger('keydown', { key: 'PageDown' });
      await nextTick();
      expect((wrapper.vm as { scrollDetails: ScrollDetails<MockItem>; }).scrollDetails.scrollOffset.y).toBe(500);

      await container.trigger('keydown', { key: 'PageUp' });
      await nextTick();
      expect((wrapper.vm as { scrollDetails: ScrollDetails<MockItem>; }).scrollDetails.scrollOffset.y).toBe(0);
    });

    it('responds to home and end keys in horizontal mode', async () => {
      const wrapper = mount(VirtualScroll, {
        props: { direction: 'horizontal', itemSize: 100, items: mockItems },
      });
      await nextTick();
      const container = wrapper.find('.virtual-scroll-container');

      await container.trigger('keydown', { key: 'End' });
      await nextTick();
      expect((wrapper.vm as { scrollDetails: ScrollDetails<MockItem>; }).scrollDetails.scrollOffset.x).toBe(9500);

      await container.trigger('keydown', { key: 'Home' });
      await nextTick();
      expect((wrapper.vm as { scrollDetails: ScrollDetails<MockItem>; }).scrollDetails.scrollOffset.x).toBe(0);
    });

    it('responds to arrows in horizontal mode', async () => {
      const wrapper = mount(VirtualScroll, {
        props: { direction: 'horizontal', itemSize: 100, items: mockItems },
      });
      await nextTick();
      const container = wrapper.find('.virtual-scroll-container');

      await container.trigger('keydown', { key: 'ArrowRight' });
      await nextTick();
      expect((wrapper.vm as { scrollDetails: ScrollDetails<MockItem>; }).scrollDetails.scrollOffset.x).toBe(100);

      await container.trigger('keydown', { key: 'ArrowLeft' });
      await nextTick();
      expect((wrapper.vm as { scrollDetails: ScrollDetails<MockItem>; }).scrollDetails.scrollOffset.x).toBe(0);
    });

    it('responds to pageup and pagedown in horizontal mode', async () => {
      const wrapper = mount(VirtualScroll, {
        props: { direction: 'horizontal', itemSize: 100, items: mockItems },
      });
      await nextTick();
      const container = wrapper.find('.virtual-scroll-container');

      await container.trigger('keydown', { key: 'PageDown' });
      await nextTick();
      expect((wrapper.vm as { scrollDetails: ScrollDetails<MockItem>; }).scrollDetails.scrollOffset.x).toBe(500);

      await container.trigger('keydown', { key: 'PageUp' });
      await nextTick();
      expect((wrapper.vm as { scrollDetails: ScrollDetails<MockItem>; }).scrollDetails.scrollOffset.x).toBe(0);
    });

    it('disables smooth scroll for large distances (home/end)', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          itemSize: 50,
          items: Array.from({ length: 1000 }, (_, i) => ({ id: i, label: `Item ${ i }` })),
          container: window,
        },
      });
      await nextTick();
      const container = wrapper.find('.virtual-scroll-container');

      const scrollToSpy = vi.spyOn(window, 'scrollTo');

      await container.trigger('keydown', { key: 'End' });
      await nextTick();

      expect(scrollToSpy).toHaveBeenCalledWith(expect.objectContaining({
        behavior: 'auto',
      }));

      scrollToSpy.mockClear();
      await container.trigger('keydown', { key: 'Home' });
      await nextTick();

      expect(scrollToSpy).toHaveBeenCalledWith(expect.objectContaining({
        behavior: 'auto',
      }));
    });

    it('responds to home and end keys in grid mode', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          columnCount: 10,
          columnWidth: 100,
          direction: 'both',
          itemSize: 50,
          items: mockItems,
        },
      });
      await nextTick();
      const container = wrapper.find('.virtual-scroll-container');

      await container.trigger('keydown', { key: 'End' });
      await nextTick();
      expect((wrapper.vm as { scrollDetails: ScrollDetails<MockItem>; }).scrollDetails.scrollOffset.y).toBe(4500);
      expect((wrapper.vm as { scrollDetails: ScrollDetails<MockItem>; }).scrollDetails.scrollOffset.x).toBe(500);

      await container.trigger('keydown', { key: 'Home' });
      await nextTick();
      expect((wrapper.vm as { scrollDetails: ScrollDetails<MockItem>; }).scrollDetails.scrollOffset.y).toBe(0);
      expect((wrapper.vm as { scrollDetails: ScrollDetails<MockItem>; }).scrollDetails.scrollOffset.x).toBe(0);
    });

    it('responds to all arrows in grid mode', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          columnCount: 10,
          columnWidth: 100,
          direction: 'both',
          itemSize: 50,
          items: mockItems,
        },
      });
      await nextTick();
      const container = wrapper.find('.virtual-scroll-container');

      await container.trigger('keydown', { key: 'ArrowDown' });
      await container.trigger('keydown', { key: 'ArrowRight' });
      await nextTick();
      expect((wrapper.vm as { scrollDetails: ScrollDetails<MockItem>; }).scrollDetails.scrollOffset.y).toBe(50);
      expect((wrapper.vm as { scrollDetails: ScrollDetails<MockItem>; }).scrollDetails.scrollOffset.x).toBe(100);

      await container.trigger('keydown', { key: 'ArrowUp' });
      await container.trigger('keydown', { key: 'ArrowLeft' });
      await nextTick();
      expect((wrapper.vm as { scrollDetails: ScrollDetails<MockItem>; }).scrollDetails.scrollOffset.y).toBe(0);
      expect((wrapper.vm as { scrollDetails: ScrollDetails<MockItem>; }).scrollDetails.scrollOffset.x).toBe(0);
    });

    it('aligns items precisely with arrow keys', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          itemSize: 100,
          items: mockItems,
        },
      });
      await nextTick();
      const container = wrapper.find('.virtual-scroll-container');

      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      vs.scrollToOffset(null, 50, { behavior: 'auto' });
      await nextTick();
      expect(vs.scrollDetails.scrollOffset.y).toBe(50);

      await container.trigger('keydown', { key: 'ArrowUp' });
      await nextTick();
      expect(vs.scrollDetails.scrollOffset.y).toBe(0);

      await container.trigger('keydown', { key: 'ArrowDown' });
      await nextTick();
      expect(vs.scrollDetails.scrollOffset.y).toBe(100);

      await container.trigger('keydown', { key: 'ArrowDown' });
      await nextTick();
      expect(vs.scrollDetails.scrollOffset.y).toBe(200);
    });

    it('aligns partially visible items at the bottom with arrow down', async () => {
      const wrapper = mount(VirtualScroll, {
        props: { itemSize: 50, items: mockItems },
      });
      await nextTick();
      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;

      // viewport 500. item 9 ends at 500.
      // scroll to 25. item 9 now ends at 525 (partially cut off).
      vs.scrollToOffset(null, 25);
      await nextTick();
      await nextTick();

      expect(vs.scrollDetails.currentEndIndex).toBe(10); // item 10 is at 500-550

      // item 10 is partially visible at bottom. ArrowDown should align it to end.
      const container = wrapper.find('.virtual-scroll-container');
      await container.trigger('keydown', { key: 'ArrowDown' });
      await nextTick();
      await nextTick();

      // item 10 ends at 550. viewport 500. targetEnd = 550 - 500 = 50.
      expect(vs.scrollDetails.scrollOffset.y).toBe(50);
    });

    it('aligns partially visible columns with arrowleft and arrowright in ltr', async () => {
      const wrapper = mount(VirtualScroll, {
        props: { direction: 'horizontal', itemSize: 100, items: mockItems },
      });
      await nextTick();
      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;

      // Viewport 500. Scroll to 50.
      // Item 0 (0-100) is partially visible at start.
      // Item 5 (500-600) is partially visible at end.
      vs.scrollToOffset(50, null);
      await nextTick();
      await nextTick();

      const container = wrapper.find('.virtual-scroll-container');

      // 1. ArrowLeft should align item 0 to start
      await container.trigger('keydown', { key: 'ArrowLeft' });
      await nextTick();
      await nextTick();
      expect(vs.scrollDetails.scrollOffset.x).toBe(0);

      // Reset
      vs.scrollToOffset(50, null);
      await nextTick();
      await nextTick();

      // 2. ArrowRight should align item 5 to end
      await container.trigger('keydown', { key: 'ArrowRight' });
      await nextTick();
      await nextTick();
      // item 5 ends at 600. viewport 500. targetEnd = 600 - 500 = 100.
      expect(vs.scrollDetails.scrollOffset.x).toBe(100);
    });

    it('aligns partially visible columns with arrowleft and arrowright in rtl', async () => {
      const container = document.createElement('div');
      container.setAttribute('dir', 'rtl');
      Object.defineProperty(container, 'clientWidth', { configurable: true, value: 500 });
      container.scrollTo = vi.fn().mockImplementation((options) => {
        if (options.left !== undefined) {
          Object.defineProperty(container, 'scrollLeft', { configurable: true, value: options.left, writable: true });
        }
        container.dispatchEvent(new Event('scroll'));
      });

      const styleSpy = vi.spyOn(window, 'getComputedStyle').mockImplementation((el) => {
        if (el === container) {
          return { direction: 'rtl' } as CSSStyleDeclaration;
        }
        return { direction: 'ltr' } as CSSStyleDeclaration;
      });

      const wrapper = mount(VirtualScroll, {
        props: {
          container,
          direction: 'horizontal',
          itemSize: 100,
          items: mockItems,
        },
      });

      await nextTick();
      await nextTick();

      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      vs.updateDirection();
      await nextTick();

      // Viewport 500. Logical scroll 50.
      // Item 0 (0-100) is partially visible at logical START (Right edge).
      // Item 5 (500-600) is partially visible at logical END (Left edge).
      vs.scrollToOffset(50, null);
      await nextTick();
      await nextTick();

      const vsContainer = wrapper.find('.virtual-scroll-container');

      // 1. ArrowRight in RTL should align item 0 to logical START
      await vsContainer.trigger('keydown', { key: 'ArrowRight' });
      await nextTick();
      await nextTick();
      expect(vs.scrollDetails.scrollOffset.x).toBe(0);

      // Reset
      vs.scrollToOffset(50, null);
      await nextTick();
      await nextTick();

      // 2. ArrowLeft in RTL should align item 5 to logical END
      await vsContainer.trigger('keydown', { key: 'ArrowLeft' });
      await nextTick();
      await nextTick();
      // item 5 ends at 600. viewport 500. targetEnd = 600 - 500 = 100.
      expect(vs.scrollDetails.scrollOffset.x).toBe(100);

      styleSpy.mockRestore();
    });

    it('ignores vertical arrows in horizontal mode', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          items: mockItems,
          direction: 'horizontal',
        },
      });
      await nextTick();
      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      const scrollToIndexSpy = vi.spyOn(vs, 'scrollToIndex');

      await wrapper.find('.virtual-scroll-container').trigger('keydown', { key: 'ArrowUp' });
      await wrapper.find('.virtual-scroll-container').trigger('keydown', { key: 'ArrowDown' });

      expect(scrollToIndexSpy).not.toHaveBeenCalled();
    });

    it('ignores horizontal arrows in vertical mode', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          items: mockItems,
          direction: 'vertical',
        },
      });
      await nextTick();
      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      const scrollToIndexSpy = vi.spyOn(vs, 'scrollToIndex');

      await wrapper.find('.virtual-scroll-container').trigger('keydown', { key: 'ArrowLeft' });
      await wrapper.find('.virtual-scroll-container').trigger('keydown', { key: 'ArrowRight' });

      expect(scrollToIndexSpy).not.toHaveBeenCalled();
    });

    it('respects snapMode="center" with ArrowDown', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          itemSize: 50,
          items: mockItems,
          snap: 'center',
        },
      });

      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;

      const container = wrapper.find('.virtual-scroll-container');
      triggerResize(container.element, 500, 500);
      await nextTick();
      await nextTick();

      // Start at item 10 centered.
      // Offset for item 10 is 10 * 50 = 500.
      // To center it in 500px viewport, scroll offset should be 500 - (500/2 - 50/2) = 500 - 225 = 275.
      vs.scrollToIndex(10, null, { align: 'center', behavior: 'auto' });
      await nextTick();
      await nextTick();

      expect(vs.scrollDetails.scrollOffset.y).toBe(275);

      await container.trigger('keydown', { key: 'ArrowDown' });
      await nextTick();
      await nextTick();

      // Should move to item 11 centered.
      // Offset for item 11 is 11 * 50 = 550.
      // Centered: 550 - 225 = 325.
      expect(vs.scrollDetails.scrollOffset.y).toBe(325);
    });

    it('respects snapMode="center" with ArrowUp', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          itemSize: 50,
          items: mockItems,
          snap: 'center',
        },
      });

      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      const container = wrapper.find('.virtual-scroll-container');
      triggerResize(container.element, 500, 500);
      await nextTick();
      await nextTick();

      vs.scrollToIndex(10, null, { align: 'center', behavior: 'auto' });
      await nextTick();
      await nextTick();

      expect(vs.scrollDetails.scrollOffset.y).toBe(275);

      await container.trigger('keydown', { key: 'ArrowUp' });
      await nextTick();
      await nextTick();

      // Should move to item 9 centered.
      // Offset for item 9 is 9 * 50 = 450.
      // Centered: 450 - 225 = 225.
      expect(vs.scrollDetails.scrollOffset.y).toBe(225);
    });

    it('respects snapMode="start" with ArrowDown', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          itemSize: 50,
          items: mockItems,
          snap: 'start',
        },
      });

      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      const container = wrapper.find('.virtual-scroll-container');
      triggerResize(container.element, 500, 500);
      await nextTick();
      await nextTick();

      // Start at index 0.
      // ArrowDown should scroll to index 1 and align to START because snap="start".
      await container.trigger('keydown', { key: 'ArrowDown' });
      await nextTick();
      await nextTick();

      // index 1 offset is 50.
      expect(vs.scrollDetails.scrollOffset.y).toBe(50);
    });

    it('respects snapMode="end" with ArrowUp', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          itemSize: 50,
          items: mockItems,
          snap: 'end',
        },
      });

      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      const container = wrapper.find('.virtual-scroll-container');
      triggerResize(container.element, 500, 500);
      await nextTick();
      await nextTick();

      // Scroll to index 20 aligned to end.
      // Index 20 bottom is (20+1)*50 = 1050.
      // End aligned: 1050 - 500 = 550.
      vs.scrollToIndex(20, null, { align: 'end', behavior: 'auto' });
      await nextTick();
      await nextTick();
      expect(vs.scrollDetails.scrollOffset.y).toBe(550);

      // ArrowUp should scroll to index 19 and align to END.
      // Index 19 bottom is 20*50 = 1000.
      // End aligned: 1000 - 500 = 500.
      await container.trigger('keydown', { key: 'ArrowUp' });
      await nextTick();
      await nextTick();

      expect(vs.scrollDetails.scrollOffset.y).toBe(500);
    });

    it('scrolls to next item with arrowdown when snap="start"', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          items: mockItems,
          itemSize: 50,
          snap: 'start',
        },
      });
      await nextTick();
      const container = wrapper.find('.virtual-scroll-container');

      await container.trigger('keydown', { key: 'ArrowDown' });
      await nextTick();
      await nextTick();

      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      expect(vs.scrollDetails.scrollOffset.y).toBe(50);
    });

    it('scrolls to previous item with arrowup when snap="start"', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          items: mockItems,
          itemSize: 50,
          snap: 'start',
        },
      });
      await nextTick();
      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      vs.scrollToIndex(1, null, { align: 'start', behavior: 'auto' });
      await nextTick();
      await nextTick();

      const container = wrapper.find('.virtual-scroll-container');
      await container.trigger('keydown', { key: 'ArrowUp' });
      await nextTick();
      await nextTick();

      expect(vs.scrollDetails.scrollOffset.y).toBe(0);
    });

    it('scrolls to next item with arrowright when snap="start" (horizontal)', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          items: mockItems,
          itemSize: 100,
          direction: 'horizontal',
          snap: 'start',
        },
      });
      await nextTick();
      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      const container = wrapper.find('.virtual-scroll-container');

      await container.trigger('keydown', { key: 'ArrowRight' });
      await nextTick();
      await nextTick();

      expect(vs.scrollDetails.scrollOffset.x).toBe(100);
    });

    it('scrolls to previous item with arrowleft when snap="end" (horizontal)', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          items: mockItems,
          itemSize: 100,
          direction: 'horizontal',
          snap: 'end',
        },
      });
      await nextTick();
      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      vs.scrollToIndex(null, 5, { align: 'end', behavior: 'auto' });
      await nextTick();
      await nextTick();

      const container = wrapper.find('.virtual-scroll-container');
      await container.trigger('keydown', { key: 'ArrowLeft' });
      await nextTick();
      await nextTick();

      // index 5 end: 600. viewport 500. offset 100.
      // index 4 end: 500. viewport 500. offset 0.
      expect(vs.scrollDetails.scrollOffset.x).toBe(0);
    });
  });

  describe('dynamic sizing & measurements', () => {
    it('adjusts total size when items are measured', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          itemSize: 0,
          items: mockItems.slice(0, 10),
        },
      });
      await nextTick();

      expect((wrapper.find('.virtual-scroll-wrapper').element as HTMLElement).style.blockSize).toBe('400px');

      const firstItem = wrapper.find('.virtual-scroll-item[data-index="0"]').element;
      triggerResize(firstItem, 100, 100);
      await nextTick();
      await nextTick();

      expect((wrapper.find('.virtual-scroll-wrapper').element as HTMLElement).style.blockSize).toBe('460px');
    });

    it('re-measures one rendered item on demand', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          itemSize: 0,
          defaultItemSize: 40,
          items: mockItems.slice(0, 10),
        },
      });
      await nextTick();

      const vm = wrapper.vm as unknown as {
        getItemSize: (index: number) => number;
        remeasureItem: (index: number) => boolean;
      };
      expect(vm.getItemSize(0)).toBe(40);

      const firstItem = wrapper.find('.virtual-scroll-item[data-index="0"]').element as HTMLElement;
      Object.defineProperty(firstItem, 'offsetHeight', { configurable: true, value: 63 });
      Object.defineProperty(firstItem, 'offsetWidth', { configurable: true, value: 100 });

      expect(vm.remeasureItem(0)).toBe(true);
      expect(vm.getItemSize(0)).toBe(63);

      // Rows outside the rendered window cannot be read from the DOM.
      expect(vm.remeasureItem(99)).toBe(false);
      wrapper.unmount();
    });

    it('does not allow columns to become 0 width due to 0-size measurements', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          bufferAfter: 0,
          bufferBefore: 0,
          columnCount: 10,
          defaultColumnWidth: 100,
          direction: 'both',
          itemSize: 50,
          items: mockItems,
        },
        slots: {
          item: ({ columnRange, index }: ItemSlotProps) => h('div', {
            'data-index': index,
          }, [
            ...Array.from({ length: columnRange.end - columnRange.start }, (_, i) => h('div', {
              class: 'cell',
              'data-col-index': columnRange.start + i,
            })),
          ]),
        },
      });

      await nextTick();

      const initialWidth = (wrapper.vm as { scrollDetails: ScrollDetails<MockItem>; }).scrollDetails.totalSize.width;
      expect(initialWidth).toBeGreaterThan(0);

      const row0 = wrapper.find('.virtual-scroll-item[data-index="0"]').element;
      const cell0 = row0.querySelector('.cell') as HTMLElement;
      expect(cell0).not.toBeNull();

      triggerResize(cell0, 0, 0);

      await nextTick();
      await nextTick();

      const currentWidth = (wrapper.vm as { scrollDetails: ScrollDetails<MockItem>; }).scrollDetails.totalSize.width;
      expect(currentWidth).toBe(initialWidth);
    });

    it('should not shift horizontally when scrolling vertically even if measurements vary slightly', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          bufferAfter: 0,
          bufferBefore: 0,
          columnCount: 10,
          defaultColumnWidth: 100,
          direction: 'both',
          itemSize: 50,
          items: mockItems,
        },
        slots: {
          item: ({ columnRange, index }: ItemSlotProps) => h('div', {
            'data-index': index,
          }, [
            ...Array.from({ length: columnRange.end - columnRange.start }, (_, i) => h('div', {
              class: 'cell',
              'data-col-index': columnRange.start + i,
            })),
          ]),
        },
      });

      await nextTick();

      expect((wrapper.vm as { scrollDetails: ScrollDetails<MockItem>; }).scrollDetails.scrollOffset.x).toBe(0);

      const row0 = wrapper.find('.virtual-scroll-item[data-index="0"]').element;
      const cells0 = [
        ...row0.querySelectorAll('.cell'),
      ];

      triggerResize(row0, 1000, 50);
      for (const cell of cells0) {
        triggerResize(cell, 110, 50);
      }

      await nextTick();
      await nextTick();

      const container = wrapper.find('.virtual-scroll-container');
      const el = container.element as HTMLElement;
      Object.defineProperty(el, 'scrollTop', { configurable: true, value: 1000, writable: true });
      await container.trigger('scroll');

      await nextTick();
      await nextTick();

      const row20 = wrapper.find('.virtual-scroll-item[data-index="20"]').element;
      const cells20 = [
        ...row20.querySelectorAll('.cell'),
      ];

      for (const cell of cells20) {
        triggerResize(cell, 110.1, 50);
      }

      await nextTick();
      await nextTick();

      expect((wrapper.vm as { scrollDetails: ScrollDetails<MockItem>; }).scrollDetails.scrollOffset.x).toBe(0);
    });

    it('correctly aligns item 50:50 auto after measurements in dynamic grid', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          bufferAfter: 5,
          bufferBefore: 5,
          columnCount: 100,
          defaultColumnWidth: 120,
          defaultItemSize: 120,
          direction: 'both',
          items: mockItems,
        },
        slots: {
          item: ({ columnRange, index }: ItemSlotProps) => h('div', {
            'data-index': index,
          }, [
            ...Array.from({ length: columnRange.end - columnRange.start }, (_, i) => h('div', {
              class: 'cell',
              'data-col-index': columnRange.start + i,
            })),
          ]),
        },
      });

      await nextTick();

      (wrapper.vm as { scrollToIndex: (r: number, c: number, a: string) => void; }).scrollToIndex(50, 50, 'auto');
      await nextTick();
      await nextTick();

      expect((wrapper.vm as { scrollDetails: ScrollDetails<MockItem>; }).scrollDetails.scrollOffset.x).toBe(5620);

      const row45El = wrapper.find('.virtual-scroll-item[data-index="45"]').element;
      const cells45 = [
        ...row45El.querySelectorAll('.cell'),
      ];

      for (const cell of cells45) {
        triggerResize(cell, 150, 120);
      }

      await nextTick();
      await nextTick();
      await nextTick();

      await new Promise((resolve) => setTimeout(resolve, 300));
      await nextTick();

      expect((wrapper.vm as { scrollDetails: ScrollDetails<MockItem>; }).scrollDetails.scrollOffset.x).toBe(5830);
    });

    it('handles fallback measurement when borderboxsize is missing', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          items: mockItems,
          itemSize: 0, // dynamic
        },
      });

      await nextTick();
      const item = wrapper.find('.virtual-scroll-item');

      Object.defineProperty(item.element, 'offsetWidth', { value: 500, configurable: true });
      Object.defineProperty(item.element, 'offsetHeight', { value: 60, configurable: true });

      triggerResize(item.element, 500, 60, false);

      await nextTick();
      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      expect(vs.getRowHeight(0)).toBe(60);
    });
  });

  describe('sticky elements', () => {
    it('applies sticky styles to marked items', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          itemSize: 50,
          items: mockItems,
          stickyIndices: [ 0 ],
        },
      });
      await nextTick();

      const container = wrapper.find('.virtual-scroll-container');
      const el = container.element as HTMLElement;

      Object.defineProperty(el, 'scrollTop', { value: 100, writable: true });
      await container.trigger('scroll');
      await nextTick();
      await nextTick();

      const item0 = wrapper.find('.virtual-scroll-item[data-index="0"]');
      expect(item0.classes()).toContain('virtual-scroll--sticky');
      expect((item0.element as HTMLElement).style.insetBlockStart).toBe('0px');
    });

    it('does not gather multiple sticky items at the top', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          itemSize: 50,
          items: mockItems,
          stickyIndices: [ 0, 1, 2 ],
        },
        slots: {
          item: (props: ItemSlotProps) => {
            const { index, item } = props as ItemSlotProps<MockItem>;
            return h('div', { class: 'item' }, `${ index }: ${ item.label }`);
          },
        },
      });

      await nextTick();
      await nextTick();

      const container = wrapper.find('.virtual-scroll-container');
      const el = container.element as HTMLElement;

      Object.defineProperty(el, 'scrollTop', { configurable: true, value: 150, writable: true });
      await container.trigger('scroll');
      await nextTick();
      await nextTick();

      const item0 = wrapper.find('.virtual-scroll-item[data-index="0"]');
      const item1 = wrapper.find('.virtual-scroll-item[data-index="1"]');
      const item2 = wrapper.find('.virtual-scroll-item[data-index="2"]');

      expect(item2.classes()).toContain('virtual-scroll--sticky');
      expect(item1.classes()).not.toContain('virtual-scroll--sticky');
      expect(item0.classes()).not.toContain('virtual-scroll--sticky');
    });

    it('scrolls only one item with arrowdown when sticky header is visible', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          bufferAfter: 0,
          bufferBefore: 0,
          itemSize: 50,
          items: Array.from({ length: 100 }, (_, i) => ({ id: i })),
          stickyHeader: true,
        },
        slots: {
          header: () => h('div', { class: 'header' }, 'Header'),
        },
      });
      await nextTick();

      const header = wrapper.find('.virtual-scroll-header');
      Object.defineProperty(header.element, 'offsetHeight', { configurable: true, value: 100 });
      triggerResize(header.element, 500, 100);

      await nextTick();
      await nextTick();

      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      const container = wrapper.find('.virtual-scroll-container');

      expect(vs.scrollDetails.currentEndIndex).toBe(7);

      vs.scrollToOffset(null, 200);
      await nextTick();
      await nextTick();

      expect(vs.scrollDetails.currentIndex).toBe(4);

      await container.trigger('keydown', { key: 'ArrowDown' });
      await nextTick();
      await nextTick();

      expect(vs.scrollDetails.scrollOffset.y).toBe(250);
    });

    it('positions the sticky header relative to the window container', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          itemSize: 50,
          items: mockItems,
          stickyHeader: true,
          showHeader: true,
          container: window,
        },
        slots: {
          header: () => h('div', { class: 'custom-header' }, 'Header'),
        },
      });
      await nextTick();
      await nextTick();

      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      expect(wrapper.find('.custom-header').exists()).toBe(true);
      expect(vs.scrollDetails.items[ 0 ]!.offset.y).toBe(0);
      wrapper.unmount();
    });
  });

  describe('scaling & massive lists', () => {
    it('items should not overlap when scaling is active', async () => {
      const itemSize = 1000;
      const rowCount = 11000;
      const massiveItems = Array.from({ length: rowCount }, (_, i) => ({ id: i, label: `Item ${ i }` }));

      const wrapper = mount(VirtualScroll, {
        props: {
          itemSize,
          items: massiveItems,
        },
        slots: {
          item: ({ index }: { index: number; }) => h('div', { class: 'item' }, `Item ${ index }`),
        },
      });

      await nextTick();
      await nextTick();

      const items = wrapper.findAll('.virtual-scroll-item');
      expect(items.length).toBeGreaterThan(1);
      expect(items.length).toBeLessThan(50);

      const item0 = items[ 0 ]!.element as HTMLElement;
      const item1 = items[ 1 ]!.element as HTMLElement;

      const style0 = item0.style.transform;
      const style1 = item1.style.transform;

      const getY = (style: string) => {
        const match = style.match(/translate\([^,]+, ([^)]+)px\)/);
        return match
          ? Number.parseFloat(match[ 1 ]!)
          : 0;
      };

      const y0 = getY(style0);
      const y1 = getY(style1);

      const diff = Math.abs(y1 - y0);
      expect(diff).toBeCloseTo(itemSize, 0);
    });

    it('emulates touch scroll when scaling is active', async () => {
      const itemSize = 1000;
      const rowCount = 11000;
      const massiveItems = Array.from({ length: rowCount }, (_, i) => ({ id: i }));

      const wrapper = mount(VirtualScroll, {
        props: {
          itemSize,
          items: massiveItems,
        },
      });

      await nextTick();
      await nextTick();

      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      expect(vs.scaleY).toBeGreaterThan(1);

      const container = wrapper.find('.virtual-scroll-container');
      const containerEl = container.element as HTMLElement;

      expect(vs.scrollDetails.scrollOffset.y).toBe(0);

      containerEl.dispatchEvent(new PointerEvent('pointerdown', {
        clientX: 0,
        clientY: 500,
        pointerId: 1,
        pointerType: 'touch',
        button: 0,
        bubbles: true,
      }));

      containerEl.dispatchEvent(new PointerEvent('pointermove', {
        clientX: 0,
        clientY: 400,
        pointerId: 1,
        pointerType: 'touch',
        bubbles: true,
      }));

      await vi.advanceTimersToNextFrame();
      expect(vs.scrollDetails.scrollOffset.y).toBeCloseTo(100, 0);

      containerEl.dispatchEvent(new PointerEvent('pointerup', {
        bubbles: true,
        pointerId: 1,
        pointerType: 'touch',
      }));
    });

    it('ignores pointer events when scaling is inactive', async () => {
      const wrapper = mount(VirtualScroll, {
        props: { itemSize: 50, items: mockItems },
      });
      await nextTick();
      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      expect(vs.scaleY).toBe(1);

      const container = wrapper.find('.virtual-scroll-container');
      const containerEl = container.element as HTMLElement;

      const pointerDownEvent = new PointerEvent('pointerdown', { button: 0, bubbles: true, clientY: 500 });
      containerEl.dispatchEvent(pointerDownEvent);

      const scrollOffsetBefore = vs.scrollDetails.scrollOffset.y;
      containerEl.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientY: 400 }));
      expect(vs.scrollDetails.scrollOffset.y).toBe(scrollOffsetBefore);
    });

    it('ignores non-primary mouse button pointerdown', async () => {
      const massiveItems = Array.from({ length: 40001 }, (_, i) => ({ id: i }));
      const wrapper = mount(VirtualScroll, {
        props: { itemSize: 250, items: massiveItems },
      });
      await nextTick();
      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      expect(vs.scaleY).toBeGreaterThan(1);

      const container = wrapper.find('.virtual-scroll-container');
      const containerEl = container.element as HTMLElement;

      const pointerDownEvent = new PointerEvent('pointerdown', {
        button: 1,
        bubbles: true,
        clientY: 500,
        pointerType: 'mouse',
      });
      containerEl.dispatchEvent(pointerDownEvent);

      const scrollOffsetBefore = vs.scrollDetails.scrollOffset.y;
      containerEl.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientY: 400 }));
      expect(vs.scrollDetails.scrollOffset.y).toBe(scrollOffsetBefore);
    });

    it('ignores pointermove and pointerup when not dragging', async () => {
      const wrapper = mount(VirtualScroll, {
        props: { itemSize: 50, items: mockItems },
      });
      await nextTick();
      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      const scrollSpy = vi.spyOn(vs, 'scrollToOffset');

      const containerEl = wrapper.find('.virtual-scroll-container').element as HTMLElement;

      const pointerMoveEvent = new PointerEvent('pointermove', { bubbles: true, clientY: 400 });
      containerEl.dispatchEvent(pointerMoveEvent);

      const pointerUpEvent = new PointerEvent('pointerup', { bubbles: true });
      containerEl.dispatchEvent(pointerUpEvent);

      expect(scrollSpy).not.toHaveBeenCalled();
    });

    it('handles pointer-based scrolling when scaling is active', async () => {
      const items = Array.from({ length: 11000 }, (_, i) => ({ id: i }));
      const wrapper = mount(VirtualScroll, {
        props: {
          itemSize: 1000, // 11M VU
          items,
        },
      });

      await nextTick();
      await nextTick();

      const vs = wrapper.vm as unknown as VirtualScrollInstance<unknown>;
      expect(vs.scaleY).toBeGreaterThan(1);

      const container = wrapper.find('.virtual-scroll-container');

      container.element.dispatchEvent(new PointerEvent('pointerdown', {
        clientX: 0,
        clientY: 100,
        button: 0,
        pointerId: 1,
        bubbles: true,
      }));
      container.element.dispatchEvent(new PointerEvent('pointermove', {
        clientX: 0,
        clientY: 50,
        pointerId: 1,
        bubbles: true,
      }));
      await nextTick();
      vi.runAllTimers(); // process requestAnimationFrame
      await nextTick();

      // Dragged 50px up.
      expect(vs.scrollDetails.scrollOffset.y).toBe(50);

      // pointerup
      container.element.dispatchEvent(new PointerEvent('pointerup', {
        clientX: 0,
        clientY: 50,
        pointerId: 1,
        bubbles: true,
      }));
      await nextTick();
    });

    it('implements inertia scrolling with friction and cancellation', async () => {
      const items = Array.from({ length: 11000 }, (_, i) => ({ id: i }));
      const wrapper = mount(VirtualScroll, {
        props: {
          itemSize: 1000,
          items,
        },
      });

      await nextTick();
      await nextTick();

      const vs = wrapper.vm as unknown as VirtualScrollInstance<unknown>;
      const container = wrapper.find('.virtual-scroll-container');

      // 1. Start inertia by swiping quickly
      container.element.dispatchEvent(new PointerEvent('pointerdown', {
        clientX: 0,
        clientY: 400,
        button: 0,
        pointerId: 1,
        bubbles: true,
      }));
      container.element.dispatchEvent(new PointerEvent('pointermove', {
        clientX: 0,
        clientY: 300,
        pointerId: 1,
        bubbles: true,
      }));
      await nextTick();

      // Swipe fast
      container.element.dispatchEvent(new PointerEvent('pointerup', {
        clientX: 0,
        clientY: 200,
        pointerId: 1,
        bubbles: true,
      }));
      await nextTick();

      // 2. Verify it continues to scroll
      vi.advanceTimersByTime(16); // step 1
      await nextTick();
      const pos1 = vs.scrollDetails.scrollOffset.y;
      expect(pos1).toBeGreaterThan(200);

      vi.advanceTimersByTime(16); // step 2
      await nextTick();
      const pos2 = vs.scrollDetails.scrollOffset.y;
      expect(pos2).toBeGreaterThan(pos1);

      // 3. Stop inertia via stopProgrammaticScroll
      vs.stopProgrammaticScroll();
      vi.advanceTimersByTime(16);
      await nextTick();
      expect(vs.scrollDetails.scrollOffset.y).toBe(pos2);
    });

    it('prevents cross-axis drift during inertia', async () => {
      const items = Array.from({ length: 11000 }, (_, i) => ({ id: i }));
      const wrapper = mount(VirtualScroll, {
        props: {
          itemSize: 1000,
          columnCount: 11000,
          columnWidth: 1000,
          direction: 'both',
          items,
        },
      });

      await nextTick();
      await nextTick();

      const vs = wrapper.vm as unknown as VirtualScrollInstance<unknown>;
      const container = wrapper.find('.virtual-scroll-container');

      // Swipe horizontally with very small vertical component
      container.element.dispatchEvent(new PointerEvent('pointerdown', {
        clientX: 400,
        clientY: 100,
        button: 0,
        pointerId: 1,
        bubbles: true,
      }));
      container.element.dispatchEvent(new PointerEvent('pointermove', {
        clientX: 300,
        clientY: 98,
        pointerId: 1,
        bubbles: true,
      }));
      await nextTick();
      vi.runAllTimers();
      await nextTick();

      container.element.dispatchEvent(new PointerEvent('pointerup', {
        clientX: 200,
        clientY: 98,
        pointerId: 1,
        bubbles: true,
      }));
      await nextTick();

      // Velocity Y should have been zeroed because X velocity is much higher
      vi.advanceTimersByTime(16);
      await nextTick();

      expect(vs.scrollDetails.scrollOffset.x).toBeGreaterThan(200);
      expect(vs.scrollDetails.scrollOffset.y).toBe(2); // Initial deltaY was 2 (100 -> 98). No more movement.
    });

    describe('large scale rendering boundaries', () => {
      const rowHeight = 1000;
      const rowCount = 11000; // 11,000,000px
      const massiveItems = Array.from({ length: rowCount }, (_, i) => ({ id: i }));
      const viewportHeight = 500;

      const variants = [
        { name: 'plain', props: {} },
        {
          name: 'sticky header',
          props: { stickyHeader: true },
          hasHeader: true,
        },
        {
          name: 'sticky footer',
          props: { stickyFooter: true },
          hasFooter: true,
        },
        {
          name: 'both sticky',
          props: { stickyHeader: true, stickyFooter: true },
          hasHeader: true,
          hasFooter: true,
        },
        { name: 'plain with gap', props: {} },
        {
          name: 'sticky header with gap',
          props: { stickyHeader: true, gap: 50 },
          hasHeader: true,
        },
        {
          name: 'sticky footer with gap',
          props: { stickyFooter: true, gap: 50 },
          hasFooter: true,
        },
        {
          name: 'both sticky with gap',
          props: { stickyHeader: true, stickyFooter: true, gap: 50 },
          hasHeader: true,
          hasFooter: true,
        },
      ];

      for (const variant of variants) {
        describe(variant.name, () => {
          it('renders last items when scrolled to end manually', async () => {
            const wrapper = mount(VirtualScroll, {
              props: {
                items: massiveItems,
                itemSize: rowHeight,
                ...variant.props,
              },
              slots: {
                ...(variant.hasHeader
                  ? { header: '<div style="height: 50px">Header</div>' }
                  : {}),
                ...(variant.hasFooter
                  ? { footer: '<div style="height: 50px">Footer</div>' }
                  : {}),
              },
            });

            await nextTick();
            await nextTick();

            const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
            const container = wrapper.find('.virtual-scroll-container');

            const totalRUHeight = vs.scrollDetails.totalSize.height;
            const maxRUOffset = totalRUHeight - vs.scrollDetails.viewportSize.height;
            const maxScroll = virtualToDisplay(maxRUOffset, vs.componentOffset.y, vs.scaleY);
            Object.defineProperty(container.element, 'scrollTop', { configurable: true, value: maxScroll });
            await container.trigger('scroll');

            await nextTick();
            await nextTick();

            const renderedIndices = vs.scrollDetails.items.map((i) => i.index);
            expect(renderedIndices).toContain(rowCount - 1);
            expect(renderedIndices).toContain(rowCount - 2);

            const lastItem = vs.scrollDetails.items.find((i) => i.index === rowCount - 1)!;
            expect(lastItem.originalY + lastItem.size.height).toBeCloseTo(vs.scrollDetails.scrollOffset.y + viewportHeight, 0);
            expect(vs.scrollDetails.scrollOffset.y + viewportHeight).toBeCloseTo(totalRUHeight, 0);

            wrapper.unmount();
          });

          it('renders last items when end key is pressed', async () => {
            const wrapper = mount(VirtualScroll, {
              props: {
                items: massiveItems,
                itemSize: rowHeight,
                ...variant.props,
              },
              slots: {
                ...(variant.hasHeader
                  ? { header: '<div style="height: 50px">Header</div>' }
                  : {}),
                ...(variant.hasFooter
                  ? { footer: '<div style="height: 50px">Footer</div>' }
                  : {}),
              },
            });

            await nextTick();
            await nextTick();

            const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
            const container = wrapper.find('.virtual-scroll-container');

            await container.trigger('keydown', { key: 'End' });

            await nextTick();
            await nextTick();

            const renderedIndices = vs.scrollDetails.items.map((i) => i.index);
            expect(renderedIndices).toContain(rowCount - 1);

            const lastItem = vs.scrollDetails.items.find((i) => i.index === rowCount - 1)!;
            expect(lastItem.originalY + lastItem.size.height).toBeCloseTo(vs.scrollDetails.scrollOffset.y + viewportHeight, 0);

            wrapper.unmount();
          });

          it('renders first items when home key is pressed after being at end', async () => {
            const wrapper = mount(VirtualScroll, {
              props: {
                items: massiveItems,
                itemSize: rowHeight,
                ...variant.props,
              },
              slots: {
                ...(variant.hasHeader
                  ? { header: '<div style="height: 50px">Header</div>' }
                  : {}),
                ...(variant.hasFooter
                  ? { footer: '<div style="height: 50px">Footer</div>' }
                  : {}),
              },
            });

            await nextTick();
            await nextTick();

            const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
            const container = wrapper.find('.virtual-scroll-container');

            vs.scrollToIndex(rowCount - 1, null, { align: 'end', behavior: 'auto' });
            await nextTick();
            await nextTick();

            await container.trigger('keydown', { key: 'Home' });
            await nextTick();
            await nextTick();

            const renderedIndices = vs.scrollDetails.items.map((i) => i.index);
            expect(renderedIndices).toContain(0);
            expect(renderedIndices).toContain(1);
            expect(vs.scrollDetails.scrollOffset.y).toBe(0);

            wrapper.unmount();
          });

          it('renders correct items when scrollbar is at boundaries', async () => {
            const wrapper = mount(VirtualScroll, {
              props: {
                items: massiveItems,
                itemSize: rowHeight,
                virtualScrollbar: true,
                ...variant.props,
              },
              slots: {
                ...(variant.hasHeader
                  ? { header: '<div style="height: 50px">Header</div>' }
                  : {}),
                ...(variant.hasFooter
                  ? { footer: '<div style="height: 50px">Footer</div>' }
                  : {}),
              },
            });

            await nextTick();
            await nextTick();

            const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;

            const maxDisplayOffset = vs.renderedHeight - vs.scrollDetails.displayViewportSize.height;
            vs.scrollToOffset(null, displayToVirtual(maxDisplayOffset, vs.componentOffset.y, vs.scaleY));

            await nextTick();
            await nextTick();

            expect(vs.scrollDetails.items.map((i) => i.index)).toContain(rowCount - 1);

            vs.scrollToOffset(null, 0);
            await nextTick();
            await nextTick();

            expect(vs.scrollDetails.items.map((i) => i.index)).toContain(0);
            expect(vs.scrollDetails.scrollOffset.y).toBe(0);

            wrapper.unmount();
          });
        });
      }
    });
  });

  describe('virtual scrollbars', () => {
    it('scrolls horizontally with shift + mousewheel when scaling is active', async () => {
      const massiveColCount = 200000;
      const massiveItems = Array.from({ length: 10 }, (_, i) => ({ id: i }));
      const wrapper = mount(VirtualScroll, {
        props: {
          columnCount: massiveColCount,
          columnWidth: 100,
          direction: 'both',
          itemSize: 50,
          items: massiveItems,
        },
      });

      await nextTick();
      await nextTick();

      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      expect(vs.scaleX).toBeGreaterThan(1);

      expect(vs.scrollDetails.scrollOffset.x).toBe(0);
      expect(vs.scrollDetails.scrollOffset.y).toBe(0);

      const wheelEvent = new WheelEvent('wheel', {
        bubbles: true,
        cancelable: true,
        deltaX: 0,
        deltaY: 100,
        shiftKey: true,
      });
      wrapper.find('.virtual-scroll-container').element.dispatchEvent(wheelEvent);

      await nextTick();

      expect(vs.scrollDetails.scrollOffset.x).toBeCloseTo(100, 0);
      expect(vs.scrollDetails.scrollOffset.y).toBe(0);
    });

    it('updates thumb size when total size changes', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          itemSize: 50,
          items: Array.from({ length: 20 }, (_, i) => ({ id: i })),
          virtualScrollbar: true,
        },
      });

      await nextTick();
      await nextTick();

      const verticalThumb = wrapper.find('.virtual-scroll-scrollbar-container .virtual-scrollbar-thumb--vertical');
      expect(verticalThumb.exists()).toBe(true);
      expect((verticalThumb.element as HTMLElement).style.blockSize).toBe('50%');

      await wrapper.setProps({
        items: Array.from({ length: 100 }, (_, i) => ({ id: i })),
      });

      await nextTick();
      await nextTick();
      await nextTick();

      expect((verticalThumb.element as HTMLElement).style.blockSize).toBe('10%');

      await wrapper.setProps({
        items: Array.from({ length: 1000 }, (_, i) => ({ id: i })),
      });

      await nextTick();
      await nextTick();
      await nextTick();

      expect((verticalThumb.element as HTMLElement).style.blockSize).toBe('6.4%');
    });

    it('labels the built-in scrollbar for assistive technology', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          itemSize: 50,
          items: Array.from({ length: 20 }, (_, i) => ({ id: i })),
          virtualScrollbar: true,
        },
      });

      await nextTick();
      await nextTick();

      expect(wrapper.find('.virtual-scrollbar-track--vertical').attributes('aria-label')).toBe('Vertical scroll');
    });

    it('scrolls when clicking on vertical scrollbar track', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          itemSize: 50,
          items: Array.from({ length: 100 }, (_, i) => ({ id: i })),
          virtualScrollbar: true,
        },
      });

      await nextTick();
      await nextTick();

      const track = wrapper.find('.virtual-scrollbar-track--vertical');
      expect(track.exists()).toBe(true);

      vi.spyOn(track.element, 'getBoundingClientRect').mockReturnValue({
        top: 0,
        left: 490,
        width: 10,
        height: 500,
        bottom: 500,
        right: 500,
      } as DOMRect);

      await track.trigger('mousedown', {
        clientY: 250,
      });

      await nextTick();

      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      expect(vs.scrollDetails.scrollOffset.y).toBeCloseTo(2250, 0);
    });

    it('scrolls to absolute end when clicking near the end of the vertical track', async () => {
      const wrapper = mount(VirtualScroll, {
        props: { itemSize: 50, items: mockItems, virtualScrollbar: true },
      });
      await nextTick();
      await nextTick();

      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      const track = wrapper.find('.virtual-scrollbar-track--vertical');

      vi.spyOn(track.element, 'getBoundingClientRect').mockReturnValue({
        bottom: 500,
        height: 500,
        left: 490,
        right: 500,
        top: 0,
        width: 10,
        x: 490,
        y: 0,
      } as DOMRect);

      await track.trigger('mousedown', { clientY: 500 });
      await nextTick();

      expect(vs.scrollDetails.scrollOffset.y).toBe(4500);
    });

    it('scrolls to absolute end when clicking near the end of the horizontal track', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          direction: 'horizontal',
          itemSize: 50,
          items: mockItems,
          virtualScrollbar: true,
        },
      });
      await nextTick();
      await nextTick();

      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      const track = wrapper.find('.virtual-scrollbar-track--horizontal');

      vi.spyOn(track.element, 'getBoundingClientRect').mockReturnValue({
        bottom: 500,
        height: 10,
        left: 0,
        right: 500,
        top: 490,
        width: 500,
        x: 0,
        y: 490,
      } as DOMRect);

      await track.trigger('mousedown', { clientX: 500 });
      await nextTick();

      expect(vs.scrollDetails.scrollOffset.x).toBe(4500);
    });

    it('scrolls when clicking on horizontal scrollbar track', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          direction: 'horizontal',
          itemSize: 100,
          items: Array.from({ length: 100 }, (_, i) => ({ id: i })),
          virtualScrollbar: true,
        },
      });

      await nextTick();
      await nextTick();

      const track = wrapper.find('.virtual-scrollbar-track--horizontal');
      expect(track.exists()).toBe(true);

      vi.spyOn(track.element, 'getBoundingClientRect').mockReturnValue({
        top: 490,
        left: 0,
        width: 500,
        height: 10,
        bottom: 500,
        right: 500,
      } as DOMRect);

      await track.trigger('mousedown', {
        clientX: 250,
      });

      await nextTick();

      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      expect(vs.scrollDetails.scrollOffset.x).toBeCloseTo(4750, 0);
    });

    it('calls internal scrolltooffset with infinity when scrollbar reaches the end', async () => {
      let capturedCallback: ((offset: number) => void) | undefined;
      const wrapper = mount(VirtualScroll, {
        props: { itemSize: 50, items: mockItems, virtualScrollbar: true },
        slots: {
          scrollbar: (slotProps: ScrollbarSlotProps) => {
            if (slotProps.scrollbarProps.axis === 'vertical') {
              capturedCallback = slotProps.scrollbarProps.scrollToOffset;
            }
            return h('div', { class: 'captured-scrollbar' });
          },
        },
      });

      await nextTick();
      await nextTick();

      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;

      triggerResize(wrapper.element as HTMLElement, 500, 500);
      await nextTick();
      await nextTick();

      expect(vs.isHydrated).toBe(true);
      expect(wrapper.find('.captured-scrollbar').exists()).toBe(true);
      expect(typeof capturedCallback).toBe('function');

      capturedCallback!(4500);
      await nextTick();
      await nextTick();

      expect(vs.scrollDetails.scrollOffset.y).toBe(4500);
    });

    it('does not show horizontal scrollbar if items fit', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          direction: 'horizontal',
          itemSize: 100,
          items: Array.from({ length: 2 }, (_, i) => ({ id: i })),
          virtualScrollbar: true,
        },
      });

      await nextTick();
      await nextTick();

      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      expect(vs.scrollbarPropsHorizontal).toBeNull();
    });

    it('offsets the scrollbar viewport by the container padding', async () => {
      const wrapper = mount(VirtualScroll, {
        attachTo: attachToBody(document.createElement('div')),
        attrs: { style: 'padding: 16px' },
        props: {
          items: mockItems,
          itemSize: 50,
          virtualScrollbar: true,
        },
      });
      await nextTick();
      await nextTick();
      const viewport = wrapper.find('.virtual-scroll-scrollbar-viewport');
      expect(viewport.exists()).toBe(true);
      // the overlay is anchored to the content box, so it must be pulled back
      // by the padding to align with the scrollport (otherwise it is clipped)
      expect((viewport.element as HTMLElement).style.insetInlineStart).toBe('-16px');
      expect((viewport.element as HTMLElement).style.insetBlockStart).toBe('-16px');
    });

    it('scrolls via the virtual scrollbar track (vertical)', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          items: mockItems,
          itemSize: 50,
          virtualScrollbar: true,
        },
      });
      await nextTick();
      await nextTick();

      const track = wrapper.find('.virtual-scrollbar-track');
      expect(track.exists()).toBe(true);
      vi.spyOn(track.element, 'getBoundingClientRect').mockReturnValue({
        top: 0,
        left: 0,
        width: 10,
        height: 100,
        bottom: 100,
        right: 10,
        x: 0,
        y: 0,
        toJSON: () => {},
      } as DOMRect);

      // Click in the middle of the track: scrollable range is 5000 - 500 = 4500,
      // so the target offset is 2250
      await track.trigger('mousedown', { clientY: 50 });
      await nextTick();
      await nextTick();

      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      expect(vs.scrollDetails.scrollOffset.y).toBeCloseTo(2250, 0);
      wrapper.unmount();
    });

    it('scrolls via the virtual scrollbar track (horizontal)', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          items: mockItems,
          itemSize: 100,
          direction: 'horizontal',
          virtualScrollbar: true,
        },
      });
      await nextTick();
      await nextTick();

      const track = wrapper.find('.virtual-scrollbar-track');
      expect(track.exists()).toBe(true);
      vi.spyOn(track.element, 'getBoundingClientRect').mockReturnValue({
        top: 0,
        left: 0,
        width: 100,
        height: 10,
        bottom: 10,
        right: 100,
        x: 0,
        y: 0,
        toJSON: () => {},
      } as DOMRect);

      // Middle of the track: scrollable range is 10000 - 500 = 9500 -> 4750
      await track.trigger('mousedown', { clientX: 50 });
      await nextTick();
      await nextTick();

      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      expect(vs.scrollDetails.scrollOffset.x).toBeCloseTo(4750, 0);
      wrapper.unmount();
    });

    it('scrolls via a custom scrollbar slot using the component track props', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          items: mockItems,
          itemSize: 50,
          virtualScrollbar: true,
        },
        slots: {
          scrollbar: (slotProps: ScrollbarSlotProps) => h('div', {
            ...(slotProps.trackProps as Record<string, unknown>),
            class: [ ...(slotProps.trackProps.class as string[]), 'custom-track' ],
          }),
        },
      });
      await nextTick();
      await nextTick();

      const track = wrapper.find('.custom-track');
      expect(track.exists()).toBe(true);
      vi.spyOn(track.element, 'getBoundingClientRect').mockReturnValue({
        top: 0,
        left: 0,
        width: 10,
        height: 100,
        bottom: 100,
        right: 10,
        x: 0,
        y: 0,
        toJSON: () => {},
      } as DOMRect);

      await track.trigger('mousedown', { clientY: 50 });
      await nextTick();
      await nextTick();

      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      expect(vs.scrollDetails.scrollOffset.y).toBeCloseTo(2250, 0);
      wrapper.unmount();
    });

    it('scrolls via a custom horizontal scrollbar slot', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          items: mockItems,
          itemSize: 100,
          direction: 'horizontal',
          virtualScrollbar: true,
        },
        slots: {
          scrollbar: (slotProps: ScrollbarSlotProps) => h('div', {
            ...(slotProps.trackProps as Record<string, unknown>),
            class: [ ...(slotProps.trackProps.class as string[]), 'custom-track' ],
          }),
        },
      });
      await nextTick();
      await nextTick();

      const track = wrapper.find('.custom-track');
      vi.spyOn(track.element, 'getBoundingClientRect').mockReturnValue({
        top: 0,
        left: 0,
        width: 100,
        height: 10,
        bottom: 10,
        right: 100,
        x: 0,
        y: 0,
        toJSON: () => {},
      } as DOMRect);

      await track.trigger('mousedown', { clientX: 50 });
      await nextTick();
      await nextTick();

      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;
      expect(vs.scrollDetails.scrollOffset.x).toBeCloseTo(4750, 0);
      wrapper.unmount();
    });
  });

  describe('ssr & hydration', () => {
    it('renders ssr range if provided', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          itemSize: 50,
          items: mockItems,
          ssrRange: { end: 20, start: 10 },
        },
        slots: {
          item: (props: ItemSlotProps) => {
            const { item } = props as ItemSlotProps<MockItem>;
            return h('div', item.label);
          },
        },
      });
      const items = wrapper.findAll('.virtual-scroll-item');
      expect(items.length).toBe(10);
      expect(items[ 0 ]?.attributes('data-index')).toBe('10');
      expect(wrapper.text()).toContain('Item 10');
    });

    it('hydrates and scrolls to initial index', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          initialScrollIndex: 50,
          itemSize: 50,
          items: mockItems,
        },
        slots: {
          item: (props: ItemSlotProps) => {
            const { item } = props as ItemSlotProps<MockItem>;
            return h('div', item.label);
          },
        },
      });
      await nextTick();
      await nextTick();
      await nextTick();
      await nextTick();
      await nextTick();

      expect(wrapper.text()).toContain('Item 50');
    });

    it('renders gaps correctly during initial mount/ssr', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          direction: 'both',
          items: mockItems.slice(0, 10),
          itemSize: 50,
          columnCount: 5,
          columnWidth: 100,
          gap: 10,
          columnGap: 20,
        },
      });

      // Check styles immediately after mount (before hydration)
      const vsWrapper = wrapper.find('.virtual-scroll-wrapper');
      const vsWrapperStyle = (vsWrapper.element as HTMLElement).style;
      expect(vsWrapperStyle.rowGap).toBe('10px');
      expect(vsWrapperStyle.columnGap).toBe('20px');

      const vsItem = wrapper.find('.virtual-scroll-item');
      const vsItemStyle = (vsItem.element as HTMLElement).style;
      expect(vsItemStyle.columnGap).toBe('20px');
    });

    it('applies the ssr column range with dynamic column widths', async () => {
      vi.useFakeTimers();
      const wrapper = mount(VirtualScroll, {
        props: {
          direction: 'both',
          columnCount: 5,
          columnWidth: 0, // dynamic
          defaultColumnWidth: 100,
          itemSize: 0, // dynamic
          defaultItemSize: 50,
          items: mockItems.slice(0, 20),
          ssrRange: { start: 1, end: 3 },
        },
        slots: {
          item: (props: ItemSlotProps) => {
            const { item } = props as ItemSlotProps<MockItem>;
            return h('div', item.label);
          },
        },
      });

      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;

      // Before hydration the ssr column range is active (colStart/colEnd default to 0)
      expect(vs.columnRange.start).toBe(0);
      expect(vs.columnRange.end).toBe(5);
      expect(wrapper.findAll('.virtual-scroll-item').length).toBeGreaterThan(0);

      await nextTick();
      await nextTick();
      await nextTick();

      // After hydration and the programmatic scroll ending, the range is re-evaluated
      vi.advanceTimersByTime(200);
      await nextTick();

      expect(vs.columnRange.end).toBe(5);
      expect(wrapper.findAll('.virtual-scroll-item').length).toBeGreaterThan(0);
      wrapper.unmount();
      vi.useRealTimers();
    });

    it('renders the ssr range for horizontal lists with dynamic sizes', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          direction: 'horizontal',
          itemSize: 0, // dynamic
          defaultItemSize: 50,
          items: mockItems,
          ssrRange: { start: 5, end: 8 },
        },
        slots: {
          item: (props: ItemSlotProps) => {
            const { item } = props as ItemSlotProps<MockItem>;
            return h('div', item.label);
          },
        },
      });

      // The ssr range rows are rendered before hydration
      const items = wrapper.findAll('.virtual-scroll-item');
      expect(items.length).toBe(3);
      expect(items[ 0 ]?.attributes('data-index')).toBe('5');

      await nextTick();
      await nextTick();
      await nextTick();
      wrapper.unmount();
    });
  });

  describe('slots & custom content', () => {
    it('renders header and footer', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          items: mockItems.slice(0, 1),
        },
        slots: {
          footer: () => h('div', 'FOOTER'),
          header: () => h('div', 'HEADER'),
        },
      });
      expect(wrapper.text()).toContain('HEADER');
      expect(wrapper.text()).toContain('FOOTER');
    });

    it('shows loading indicator', async () => {
      const wrapper = mount(VirtualScroll, {
        props: { items: [], loading: true },
        slots: {
          loading: () => h('div', 'LOADING...'),
        },
      });
      expect(wrapper.text()).toContain('LOADING...');
    });

    it('triggers refresh and updates items', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          itemSize: 50,
          items: mockItems.slice(0, 10),
        },
      });
      await nextTick();

      const vs = wrapper.vm as { scrollDetails: ScrollDetails<MockItem>; refresh: () => void; };
      vs.refresh();
      await nextTick();
      expect(vs.scrollDetails.items.length).toBeGreaterThan(0);
      expect(vs.scrollDetails.items.length).toBeLessThan(50);
    });

    it('handles sticky header and footer measurements', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          items: mockItems.slice(0, 10),
          itemSize: 50,
          stickyFooter: true,
          stickyHeader: true,
        },
        slots: {
          footer: h('div', { class: 'footer', style: 'height: 30px' }, 'FOOTER'),
          header: h('div', { class: 'header', style: 'height: 40px' }, 'HEADER'),
        },
      });
      await nextTick();
      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;

      const headerEl = wrapper.find('.virtual-scroll-header').element as HTMLElement;
      const footerEl = wrapper.find('.virtual-scroll-footer').element as HTMLElement;

      Object.defineProperty(headerEl, 'offsetHeight', { configurable: true, value: 40 });
      Object.defineProperty(footerEl, 'offsetHeight', { configurable: true, value: 30 });

      triggerResize(headerEl, 500, 40);
      triggerResize(footerEl, 500, 30);

      await nextTick();
      await nextTick();

      // items 10 * 50 = 500. header 40. footer 30. total = 570.
      expect(vs.scrollDetails.totalSize.height).toBe(570);
    });

    it('accounts for sticky header and footer in scroll padding', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          items: mockItems,
          itemSize: 50,
          stickyHeader: true,
        },
        slots: {
          header: () => h('div', { class: 'header', style: 'height: 40px' }, 'HEADER'),
        },
      });

      await nextTick();
      await nextTick();

      const headerEl = wrapper.find('.virtual-scroll-header').element as HTMLElement;
      Object.defineProperty(headerEl, 'offsetHeight', { configurable: true, value: 40 });
      triggerResize(headerEl, 500, 40);
      await nextTick();
      await nextTick();

      const vs = wrapper.vm as { scrollDetails: ScrollDetails<MockItem>; };
      // 100 items * 50 + 40px sticky header padding
      expect(vs.scrollDetails.totalSize.height).toBe(5040);
    });

    it('resets measured padding when header/footer is removed', async () => {
      const TestComponent = {
        components: { VirtualScroll },
        props: [ 'showHeader', 'showFooter' ],
        template: `
          <VirtualScroll :itemSize="50" :items="items">
            <template v-if="showHeader" #header>
              <div class="header" style="height: 100px">HEADER</div>
            </template>
            <template v-if="showFooter" #footer>
              <div class="footer" style="height: 100px">FOOTER</div>
            </template>
          </VirtualScroll>
        `,
        data() {
          return {
            items: Array.from({ length: 10 }, (_, i) => ({ id: i })),
          };
        },
      };

      const wrapper = mount(TestComponent, {
        props: {
          showHeader: true,
          showFooter: true,
        },
      });

      await nextTick();

      const vs = wrapper.findComponent(VirtualScroll as unknown as DefineComponent).vm as unknown as VirtualScrollInstance<MockItem>;

      const headerEl = wrapper.find('.virtual-scroll-header').element as HTMLElement;
      const footerEl = wrapper.find('.virtual-scroll-footer').element as HTMLElement;

      Object.defineProperty(headerEl, 'offsetHeight', { configurable: true, value: 100 });
      Object.defineProperty(footerEl, 'offsetHeight', { configurable: true, value: 100 });

      triggerResize(headerEl, 500, 100);
      triggerResize(footerEl, 500, 100);

      await nextTick();
      await nextTick();

      expect(vs.scrollDetails.totalSize.height).toBe(700);

      await wrapper.setProps({ showHeader: false });
      await nextTick();
      await nextTick();

      expect(vs.scrollDetails.totalSize.height).toBe(600);

      await wrapper.setProps({ showFooter: false });
      await nextTick();
      await nextTick();

      expect(vs.scrollDetails.totalSize.height).toBe(500);
    });

    it('renders custom loading slot and horizontal loading style', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          items: mockItems,
          loading: true,
          direction: 'horizontal',
        },
        slots: {
          loading: () => h('div', 'Loading...'),
        },
      });

      await nextTick();
      const loading = wrapper.find('.virtual-scroll-loading');
      expect(loading.exists()).toBe(true);
      expect(loading.element.getAttribute('aria-live')).toBe('polite');

      const style = (loading.element as HTMLElement).style;
      expect(style.display).toBe('inline-block');
      expect(style.blockSize).toBe('100%');

      wrapper.unmount();
    });

    it('covers horizontal and vertical scrollbar slots', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          items: mockItems,
          direction: 'both',
          columnCount: 5,
          columnWidth: 200, // Total 1000 > 500
          itemSize: 100, // Total 100 * 100 = 10000 > 500
          virtualScrollbar: true,
        },
        slots: {
          scrollbar: (slotProps: ScrollbarSlotProps) => h('div', { class: `custom-${ slotProps.axis }` }, slotProps.axis),
        },
      });
      await nextTick();
      await nextTick();

      expect(wrapper.find('.custom-vertical').exists()).toBe(true);
      expect(wrapper.find('.custom-horizontal').exists()).toBe(true);
      wrapper.unmount();
    });
  });

  describe('dynamic list changes', () => {
    it('clamps scroll position when items count decreases (with scaling)', async () => {
      const items = ref(Array.from({ length: 11000 }, (_, i) => ({ id: i })));
      const wrapper = mount({
        components: { VirtualScroll },
        setup() {
          return { items };
        },
        template: '<VirtualScroll :items="items" :item-size="1000" style="height: 500px" />',
      });
      await nextTick();
      await nextTick();
      const vs = wrapper.findComponent(VirtualScroll as unknown as DefineComponent).vm as unknown as VirtualScrollInstance<MockItem>;

      expect(vs.scaleY).toBeGreaterThan(1);

      vs.scrollToIndex(10500, null, { align: 'start', behavior: 'auto' });
      await nextTick();
      await nextTick();

      expect(vs.scrollDetails.scrollOffset.y).toBe(10500000);

      items.value = Array.from({ length: 1000 }, (_, i) => ({ id: i }));
      await nextTick();
      await nextTick();

      expect(vs.scrollDetails.scrollOffset.y).toBeLessThanOrEqual(1000000 - 500);
    });

    it('syncs display scroll position when total height changes (with scaling)', async () => {
      const items = ref(Array.from({ length: 30000 }, (_, i) => ({ id: i })));
      const wrapper = mount({
        components: { VirtualScroll },
        setup() {
          return { items };
        },
        template: '<VirtualScroll :items="items" :item-size="1000" style="height: 500px" />',
      });
      await nextTick();
      await nextTick();
      const vs = wrapper.findComponent(VirtualScroll as unknown as DefineComponent).vm as unknown as VirtualScrollInstance<MockItem>;

      vs.scrollToOffset(null, 10000000);
      await nextTick();
      await nextTick();

      const initialDisplayScroll = (wrapper.find('.virtual-scroll-container').element as HTMLElement).scrollTop;

      items.value = Array.from({ length: 40000 }, (_, i) => ({ id: i }));
      await nextTick();
      await nextTick();

      const newDisplayScroll = (wrapper.find('.virtual-scroll-container').element as HTMLElement).scrollTop;
      expect(newDisplayScroll).not.toBe(initialDisplayScroll);
      expect(vs.scrollDetails.scrollOffset.y).toBeCloseTo(10000000, 0);
    });

    it('updates pending scroll index when items are prepended in a dynamic list', async () => {
      const items = ref(Array.from({ length: 50 }, (_, i) => ({ id: i })));
      const wrapper = mount({
        components: { VirtualScroll },
        setup() {
          return { items };
        },
        template: '<VirtualScroll :items="items" :item-size="50" restore-scroll-on-prepend style="height: 200px" />',
      });

      await nextTick();
      await nextTick();
      await nextTick();

      const vs = wrapper.findComponent(VirtualScroll as unknown as DefineComponent).vm as unknown as VirtualScrollInstance<MockItem>;

      expect(vs.isHydrated).toBe(true);

      vs.scrollToIndex(10, null, { behavior: 'smooth', align: 'start' });
      await nextTick();
      await nextTick();

      items.value = [
        { id: -2 },
        { id: -1 },
        ...items.value,
      ];

      for (let i = 0; i < 15; i++) {
        await nextTick();
      }

      expect(vs.scrollDetails.scrollOffset.y).toBeCloseTo(600, 0);
    });

    it('recycles items and maintains a small rendered item count', async () => {
      const items = Array.from({ length: 1000 }, (_, i) => ({ id: i }));
      const wrapper = mount(VirtualScroll, {
        props: {
          items,
          itemSize: 50,
        },
      });

      await nextTick();
      await nextTick();

      expect(wrapper.findAll('.virtual-scroll-item').length).toBe(15);

      const vs = wrapper.vm as unknown as VirtualScrollInstance<MockItem>;

      vs.scrollToOffset(null, 5000, { behavior: 'auto' });
      await nextTick();
      await nextTick();

      expect(wrapper.findAll('.virtual-scroll-item').length).toBe(20);

      vs.scrollToOffset(null, 49500, { behavior: 'auto' });
      await nextTick();
      await nextTick();

      expect(wrapper.findAll('.virtual-scroll-item').length).toBe(15);
    });
  });

  describe('snap', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    it('snaps to item when scrolling stops if snap prop is true', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          itemSize: 50,
          items: mockItems,
          snap: true,
        },
      });
      await nextTick();

      const container = wrapper.find('.virtual-scroll-container');
      const el = container.element as HTMLElement;

      // Mock scrollTo on the element instance to capture calls and update state
      el.scrollTo = vi.fn().mockImplementation((opts: ScrollToOptions) => {
        if (opts.top !== undefined) {
          el.scrollTop = opts.top;
        }
      });

      // Simulate user scrolling to 75
      Object.defineProperty(el, 'scrollTop', { value: 75, writable: true });
      await container.trigger('scroll');

      await nextTick();

      // Advance timer to trigger snap timeout (250ms)
      vi.advanceTimersByTime(300);
      await nextTick();

      // scrollTo should have been called to snap to 50
      expect(el.scrollTo).toHaveBeenCalledWith(expect.objectContaining({ top: 50, behavior: 'smooth', left: 0 }));
    });

    it('does not snap if snap prop is false', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          itemSize: 50,
          items: mockItems,
          snap: false,
        },
      });
      await nextTick();

      const container = wrapper.find('.virtual-scroll-container');
      const el = container.element as HTMLElement;

      el.scrollTo = vi.fn();

      // Scroll to 75
      Object.defineProperty(el, 'scrollTop', { value: 75, writable: true });
      await container.trigger('scroll');

      await nextTick();

      // Clear previous calls (if any, though trigger scroll shouldn't call scrollTo)
      vi.mocked(el.scrollTo).mockClear();

      // Advance timer
      vi.advanceTimersByTime(300);
      await nextTick();

      expect(el.scrollTo).not.toHaveBeenCalled();
    });

    it('snaps to center if snap prop is "center"', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          itemSize: 100,
          items: mockItems,
          snap: 'center',
        },
      });
      await nextTick();

      const container = wrapper.find('.virtual-scroll-container');
      const el = container.element as HTMLElement;

      el.scrollTo = vi.fn().mockImplementation((opts: ScrollToOptions) => {
        if (opts.top !== undefined) {
          el.scrollTop = opts.top;
        }
      });

      // Viewport 500. Center is 250. Scroll to 20 -> center is 270.
      // Item at 270 is index 2 (200-300).
      // Snaps index 2 to center. Item center is 250. Viewport center is 250. Top = 0.
      Object.defineProperty(el, 'scrollTop', { value: 20, writable: true, configurable: true });
      await container.trigger('scroll');

      await nextTick();
      vi.advanceTimersByTime(300);
      await nextTick();

      expect(el.scrollTo).toHaveBeenCalledWith(expect.objectContaining({ top: 0, behavior: 'smooth', left: 0 }));
    });

    it('respects snap mode with PageUp and PageDown', async () => {
      vi.useRealTimers();
      const wrapper = mount(VirtualScroll, {
        props: {
          itemSize: 100,
          items: mockItems,
          snap: 'center',
        },
      });
      await nextTick();
      const container = wrapper.find('.virtual-scroll-container');

      // 500px viewport, 100px items.
      // Initially at 0. centerIdx is index 2 (center 250).
      // currentEndIndex is 4 (400..500). pageSize is 4 - 0 = 4.
      // PageDown -> target = centerIdx + 4 = 6. align 'center'.
      // index 6 center is 650. To center it in 500px viewport: scrollTop = 650 - 250 = 400.

      await container.trigger('keydown', { key: 'PageDown' });
      await nextTick();
      expect((wrapper.vm as { scrollDetails: ScrollDetails<MockItem>; }).scrollDetails.scrollOffset.y).toBe(400);

      // PageUp -> target = centerIdx - 4 = 6 - 4 = 2. align 'center'.
      // index 2 center is 250. scrollTop = 250 - 250 = 0.
      await container.trigger('keydown', { key: 'PageUp' });
      await nextTick();
      expect((wrapper.vm as { scrollDetails: ScrollDetails<MockItem>; }).scrollDetails.scrollOffset.y).toBe(0);
    });

    it('respects snapMode="start" with PageUp', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          itemSize: 100,
          items: mockItems,
          snap: 'start',
        },
      });
      await nextTick();
      const container = wrapper.find('.virtual-scroll-container');

      // 500px viewport, 100px items.
      // Scroll to 1000px (item 10 is at the top).
      (wrapper.vm as { scrollToIndex: (row: number, col: number | null, align: unknown) => void; }).scrollToIndex(10, null, 'start');
      await nextTick();
      expect((wrapper.vm as { scrollDetails: ScrollDetails<MockItem>; }).scrollDetails.scrollOffset.y).toBe(1000);

      // PageUp with snapMode="start" -> getPageTarget(true, false) -> return startIdx - pageSize = 10 - 4 = 6.
      // align will be snapMode || 'end' = 'start'.
      await container.trigger('keydown', { key: 'PageUp' });
      await nextTick();
      // align 'start' for index 6 is 600.
      expect((wrapper.vm as { scrollDetails: ScrollDetails<MockItem>; }).scrollDetails.scrollOffset.y).toBe(600);
    });

    it('respects snapMode="end" with PageDown', async () => {
      const wrapper = mount(VirtualScroll, {
        props: {
          itemSize: 100,
          items: mockItems,
          snap: 'end',
        },
      });
      await nextTick();
      const container = wrapper.find('.virtual-scroll-container');

      // 500px viewport, 100px items.
      // Initially at 0..500. endIdx is 4.
      // PageDown with snapMode="end" -> getPageTarget(true, true) -> return endIdx + pageSize = 4 + 4 = 8.
      // align will be snapMode || 'start' = 'end'.
      await container.trigger('keydown', { key: 'PageDown' });
      await nextTick();
      // align 'end' for index 8 is 900 - 500 = 400.
      expect((wrapper.vm as { scrollDetails: ScrollDetails<MockItem>; }).scrollDetails.scrollOffset.y).toBe(400);
    });
  });
});
