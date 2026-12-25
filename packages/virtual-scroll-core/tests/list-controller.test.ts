/* global ScrollToOptions */
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createVirtualScrollList } from '../src/default-controllers';

const items = Array.from({ length: 100 }, (_, index) => ({ index, label: `Item ${ index }` }));

/** Lets the default reactivity flush its mount tick and watcher microtasks. */
async function flush(): Promise<void> {
  await Promise.resolve();
  await Promise.resolve();
  await Promise.resolve();
}

function makeHost(width = 500, height = 400) {
  const element = document.createElement('div');
  Object.defineProperty(element, 'clientWidth', { configurable: true, value: width });
  Object.defineProperty(element, 'clientHeight', { configurable: true, value: height });
  Object.defineProperty(element, 'scrollWidth', { configurable: true, value: width });
  Object.defineProperty(element, 'scrollHeight', { configurable: true, value: 4000 });
  element.scrollTo = vi.fn((options: ScrollToOptions) => {
    element.scrollTop = options.top ?? element.scrollTop;
    element.scrollLeft = options.left ?? element.scrollLeft;
    element.dispatchEvent(new Event('scroll'));
  }) as unknown as typeof element.scrollTo;
  document.body.append(element);
  return element;
}

function makeList(overrides: Record<string, unknown> = {}) {
  const host = makeHost();
  const wrapper = document.createElement('div');
  const header = document.createElement('div');
  const footer = document.createElement('div');
  host.append(header, wrapper, footer);
  const onScroll = vi.fn();
  const onVisibleRangeChange = vi.fn();
  const onItemActivate = vi.fn();
  const controller = createVirtualScrollList({
    props: {
      items,
      itemSize: 40,
      ...overrides,
    },
    containerId: 'list-test',
    onScroll,
    onVisibleRangeChange,
    onItemActivate,
  });
  controller.setHost(host);
  controller.setWrapper(wrapper);
  controller.setHeader(header);
  controller.setFooter(footer);
  controller.mount();
  return {
    controller,
    host,
    wrapper,
    header,
    footer,
    onScroll,
    onVisibleRangeChange,
    onItemActivate,
  };
}

describe('createVirtualScrollList', () => {
  beforeEach(() => {
    globalThis.ResizeObserver = class ResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
  });

  it('renders the window and updates the snapshot from scroll events', async () => {
    const { controller, host, onScroll, onVisibleRangeChange } = makeList();
    const listener = vi.fn();
    controller.subscribe(listener);
    await flush();

    const first = controller.getSnapshot();
    expect(first.renderedItems.length).toBeGreaterThan(0);
    expect(first.renderedVirtualHeight).toBe(4000);
    expect(first.containerRole).toBeUndefined();

    host.scrollTop = 1000;
    host.dispatchEvent(new Event('scroll'));
    const next = controller.getSnapshot();
    expect(next.scrollDetails.scrollOffset.y).toBe(1000);
    expect(next.renderedItems.some((item) => item.index === 25)).toBe(true);
    expect(next).not.toBe(first);
    await Promise.resolve();
    expect(listener).toHaveBeenCalled();
    expect(onScroll).toHaveBeenCalled();
    expect(onVisibleRangeChange).toHaveBeenCalled();

    controller.unmount();
    host.remove();
  });

  it('exposes the engine and applies prop updates', () => {
    const { controller } = makeList();
    expect(controller.engine.getSnapshot().renderedItems.length).toBeGreaterThan(0);

    controller.updateProps({
      items: items.slice(0, 5),
      itemSize: 40,
    });
    expect(controller.getSnapshot().renderedItems).toHaveLength(5);
    expect(controller.getSnapshot().wrapperAriaProps[ 'aria-setsize' ]).toBe(5);

    controller.updateProps({
      items: items.slice(0, 5),
      itemSize: 40,
    });
    controller.unmount();
  });

  it('wires keyboard navigation and activation from the role', async () => {
    const { controller, host, onItemActivate } = makeList({ role: 'listbox' });

    expect(controller.getSnapshot().wrapperRole).toBe('listbox');
    expect(controller.getSnapshot().itemRole).toBe('option');

    controller.handleKeyDown(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    await flush();
    expect(controller.getSnapshot().activeIndex).toBe(0);
    expect(controller.getSnapshot().liveMessage).toBe('Item 1 of 100');
    expect(host.querySelector('[data-virtual-scroll-live]')?.textContent).toBe('Item 1 of 100');

    const descendant = controller.getSnapshot().activeDescendant;
    expect(descendant).toBe('list-test-item-0');
    expect(controller.getItemAttrs(0).id).toBe('list-test-item-0');

    controller.handleKeyDown(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(onItemActivate).toHaveBeenCalledWith(0, items[ 0 ]);

    controller.handleItemActivate(3);
    expect(controller.getSnapshot().activeIndex).toBe(3);
    expect(controller.getSnapshot().activeDescendant).toBe('list-test-item-3');

    await Promise.resolve();
    controller.unmount();
  });

  it('keeps viewport activation for plain lists', () => {
    const { controller, host } = makeList();
    controller.handleKeyDown(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    expect(controller.getSnapshot().activeIndex).toBe(-1);
    expect(controller.getSnapshot().activeDescendant).toBeUndefined();
    expect(host.querySelector('[data-virtual-scroll-live]')).toBeNull();
    controller.unmount();
  });

  it('builds the grid ARIA model for two-axis lists', () => {
    const { controller } = makeList({ direction: 'both', columnCount: 4, columnWidth: 100 });
    const snapshot = controller.getSnapshot();
    expect(snapshot.wrapperRole).toBe('grid');
    expect(snapshot.itemRole).toBe('row');
    expect(snapshot.cellRole).toBe('gridcell');
    expect(snapshot.wrapperAriaProps[ 'aria-rowcount' ]).toBe(100);
    expect(snapshot.wrapperAriaProps[ 'aria-colcount' ]).toBe(4);
    expect(controller.getItemAriaProps(2)).toMatchObject({ 'aria-rowindex': 3, role: 'row' });
    expect(controller.getCellAriaProps(1)).toEqual({ role: 'gridcell', 'aria-colindex': 2 });
    controller.unmount();
  });

  it('marks labelled containers as regions and exposes root ARIA state', () => {
    const { controller } = makeList({ ariaLabel: 'Tasks', loading: true });
    const snapshot = controller.getSnapshot();
    expect(snapshot.containerRole).toBe('region');
    expect(snapshot.rootAriaProps).toMatchObject({
      'aria-label': 'Tasks',
      'aria-busy': 'true',
    });
    controller.unmount();
  });

  it('applies sticky header/footer styles and measures them', async () => {
    const { controller, header, footer } = makeList({ stickyHeader: true, stickyFooter: true });
    Object.defineProperty(header, 'offsetHeight', { configurable: true, value: 48 });
    Object.defineProperty(footer, 'offsetHeight', { configurable: true, value: 32 });
    controller.setHeader(header);
    controller.setFooter(footer);
    await Promise.resolve();

    const snapshot = controller.getSnapshot();
    expect(snapshot.headerStyle).toMatchObject({ position: 'sticky', insetBlockStart: 0 });
    expect(snapshot.footerStyle).toMatchObject({ position: 'sticky', insetBlockEnd: 0 });
    controller.unmount();
  });

  it('positions items with sticky padding and highlights the active item', async () => {
    const { controller } = makeList({
      role: 'listbox',
      stickyIndices: [ 0 ],
      scrollPaddingStart: 8,
    });
    await flush();
    const itemsSnapshot = controller.getSnapshot().renderedItems;
    const sticky = itemsSnapshot.find((item) => item.index === 0)!;
    const stickyStyle = controller.getItemStyle(sticky) as Record<string, unknown>;
    expect(Object.keys(stickyStyle).length).toBeGreaterThan(0);

    controller.setActiveIndex(10);
    const style = controller.getItemStyle(itemsSnapshot.find((item) => item.index === 10)!) as Record<string, unknown>;
    expect(style.outline).toBe('2px solid currentColor');
    controller.unmount();
  });

  it('hides the loading slot until loading is true', () => {
    const { controller } = makeList({ loading: false });
    expect(controller.getSnapshot().loadingStyle.visibility).toBe('hidden');
    controller.updateProps({ items, itemSize: 40, loading: true });
    expect(controller.getSnapshot().loadingStyle.visibility).toBe('visible');
    controller.unmount();
  });

  it('scrolls programmatically and stops programmatic scrolling', () => {
    const { controller, host } = makeList();
    controller.scrollToIndex(10, null, { align: 'start', behavior: 'auto' });
    expect(host.scrollTo).toHaveBeenCalled();
    controller.stopProgrammaticScroll();
    controller.updateDirection();
    controller.updateHostOffset();
    expect(typeof controller.getItemOffset(3)).toBe('number');
    expect(typeof controller.getRowHeight(3)).toBe('number');
    controller.unmount();
  });

  it('refreshes and remeasures rendered items', async () => {
    const { controller, host } = makeList();
    const item = document.createElement('div');
    item.dataset.index = '0';
    Object.defineProperty(item, 'offsetWidth', { configurable: true, value: 100 });
    Object.defineProperty(item, 'offsetHeight', { configurable: true, value: 40 });
    controller.setItemRef(item, 0);
    await flush();
    expect(controller.remeasureItem(1)).toBe(false);
    expect(controller.remeasureItem(0)).toBe(true);
    controller.refresh();
    await Promise.resolve();
    controller.unmount();
    host.remove();
  });
});
