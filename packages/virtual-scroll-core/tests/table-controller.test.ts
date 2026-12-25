/* global ScrollToOptions */
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createVirtualScrollTable } from '../src/default-controllers';

const items = Array.from({ length: 100 }, (_, index) => ({ index, label: `Row ${ index }` }));

function makeHost(width = 500, height = 500) {
  const element = document.createElement('div');
  Object.defineProperty(element, 'clientWidth', { configurable: true, value: width });
  Object.defineProperty(element, 'clientHeight', { configurable: true, value: height });
  Object.defineProperty(element, 'scrollWidth', { configurable: true, value: width });
  Object.defineProperty(element, 'scrollHeight', { configurable: true, value: height });
  element.scrollTo = vi.fn((options: ScrollToOptions) => {
    element.scrollTop = options.top ?? element.scrollTop;
    element.scrollLeft = options.left ?? element.scrollLeft;
    element.dispatchEvent(new Event('scroll'));
  }) as unknown as typeof element.scrollTo;
  document.body.append(element);
  return element;
}

function makeTable(host: HTMLElement) {
  const table = document.createElement('table');
  const thead = document.createElement('thead');
  const tbody = document.createElement('tbody');
  const tfoot = document.createElement('tfoot');
  table.append(thead, tbody, tfoot);
  host.append(table);
  return { table, thead, tbody, tfoot };
}

function makeController(overrides: Record<string, unknown> = {}) {
  const host = makeHost();
  const { table, thead, tbody, tfoot } = makeTable(host);
  const controller = createVirtualScrollTable({
    props: {
      items,
      itemSize: 40,
      ...overrides,
    },
    containerId: 'table-test',
  });
  controller.setHost(host);
  controller.setWrapper(tbody);
  controller.setHeader(thead);
  controller.setFooter(tfoot);
  controller.mount();
  return {
    controller,
    host,
    table,
    thead,
    tbody,
    tfoot,
  };
}

describe('createVirtualScrollTable', () => {
  beforeEach(() => {
    globalThis.ResizeObserver = class ResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
  });

  it('renders absolute table rows and exposes the table roles', async () => {
    const { controller, host, table } = makeController();
    await Promise.resolve();

    const snapshot = controller.getSnapshot();
    expect(snapshot.containerTag).toBe('table');
    expect(snapshot.renderedItems.length).toBeGreaterThan(0);
    expect(snapshot.wrapperAriaProps[ 'aria-rowcount' ]).toBe(100);
    expect(snapshot.getItemAttrs(3)).toMatchObject({ id: 'table-test-item-3', 'data-index': 3, role: 'row' });
    expect(snapshot.getItemAriaProps(3)).toEqual({ 'aria-rowindex': 4, role: 'row' });
    expect(snapshot.getCellAriaProps(1)).toEqual({ role: 'cell', 'aria-colindex': 2 });
    expect(snapshot.getItemStyle(snapshot.renderedItems[ 0 ]!).transform).toContain('translate');
    expect(snapshot.spacerStyle).toHaveProperty('blockSize');

    controller.unmount();
    host.remove();
    table.remove();
  });

  it('switches to flow mode and computes spacers', async () => {
    const { controller, host } = makeController({ flowTable: true });
    await Promise.resolve();

    const snapshot = controller.getSnapshot();
    expect(snapshot.containerTag).toBe('div');
    expect(snapshot.isFlowTable).toBe(true);
    expect(snapshot.flowSpacers).toEqual({
      top: 0,
      bottom: expect.any(Number),
    });
    expect(snapshot.flowTableStyle.width).toBeUndefined();
    expect(snapshot.getItemStyle(snapshot.renderedItems[ 0 ]!, true).transform).toBeUndefined();

    controller.unmount();
    host.remove();
  });

  it('pins explicit flow columns and exposes the flow table width', async () => {
    const { controller, host } = makeController({
      flowTable: true,
      columnWidths: [ 80, 120 ],
    });
    await Promise.resolve();
    await Promise.resolve();

    const snapshot = controller.getSnapshot();
    expect(snapshot.flowColgroup).toEqual([ 80, 120 ]);
    expect(snapshot.flowTableStyle.width).toBe('200px');

    controller.updateProps({ items, itemSize: 40, flowTable: true });
    await Promise.resolve();
    expect(controller.getSnapshot().flowColgroup).toBeNull();

    controller.unmount();
    host.remove();
  });

  it('exposes keyboard state and scroll APIs', async () => {
    const { controller, host } = makeController({ keyboardActivation: 'item' });
    await Promise.resolve();

    controller.setActiveIndex(2);
    const event = new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true });
    controller.handleKeyDown(event);
    expect(controller.getSnapshot().activeIndex).toBeGreaterThanOrEqual(2);
    expect(controller.getSnapshot().activeDescendant).toBeDefined();

    controller.scrollToIndex(50, null, { align: 'start', behavior: 'auto' });
    expect(host.scrollTo).toHaveBeenCalled();
    controller.scrollToOffset(0, 100);
    controller.scrollToOffsetForScrollbar('vertical', 10);
    controller.stopProgrammaticScroll();
    controller.updateDirection();
    controller.updateHostOffset();
    controller.remeasureItem(0);
    controller.updateItemSize(0, 500, 50);
    controller.updateItemSizes([
      { index: 1, inlineSize: 500, blockSize: 50 },
    ]);
    controller.refresh();
    expect(controller.getRowHeight(1)).toBeGreaterThan(0);
    expect(controller.getColumnWidth(0)).toBeGreaterThan(0);
    expect(controller.getRowIndexAt(0)).toBeGreaterThanOrEqual(0);
    expect(controller.getColumnIndexAt(0)).toBeGreaterThanOrEqual(0);
    expect(controller.getLoadingSlotSize()).toBe(0);

    controller.unmount();
    host.remove();
  });

  it('renders and scrolls virtual scrollbars', async () => {
    const { controller, host } = makeController({ virtualScrollbar: true });
    await Promise.resolve();
    await Promise.resolve();

    const snapshot = controller.getSnapshot();
    expect(snapshot.showVirtualScrollbars).toBe(true);
    expect(snapshot.verticalScrollbar?.axis).toBe('vertical');
    expect(snapshot.verticalScrollbar?.trackClass).toContain('virtual-scrollbar-track');
    expect(snapshot.verticalScrollbar?.thumbClass).toContain('virtual-scrollbar-thumb');

    const track = document.createElement('div');
    const click = new MouseEvent('mousedown', { clientY: 10 });
    Object.defineProperty(track, 'getBoundingClientRect', {
      value: () => ({
        top: 0,
        left: 0,
        width: 10,
        height: 100,
        right: 10,
        bottom: 100,
        x: 0,
        y: 0,
        toJSON() {},
      }),
    });
    Object.defineProperty(click, 'currentTarget', { value: track });
    Object.defineProperty(click, 'target', { value: track });
    snapshot.verticalScrollbar?.onTrackClick(click);
    expect(host.scrollTo).toHaveBeenCalled();

    controller.unmount();
    host.remove();
  });

  it('subscribes to changes and supports a host without a version counter', async () => {
    const { controller, host } = makeController();
    const listener = vi.fn();
    const unsubscribe = controller.subscribe(listener);
    host.scrollTop = 100;
    host.dispatchEvent(new Event('scroll'));
    await Promise.resolve();
    expect(listener).toHaveBeenCalled();
    unsubscribe();

    controller.unmount();
    host.remove();
  });
});
