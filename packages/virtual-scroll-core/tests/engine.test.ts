/* global ScrollToOptions */
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createVirtualScroll } from '../src/engine';
import { DefaultReactivity } from '../src/reactivity';

const items = Array.from({ length: 100 }, (_, index) => ({ index }));

function makeContainer(width = 500, height = 500) {
  const element = document.createElement('div');
  Object.defineProperty(element, 'clientWidth', { configurable: true, value: width });
  Object.defineProperty(element, 'clientHeight', { configurable: true, value: height });
  element.scrollTo = vi.fn((options: ScrollToOptions) => {
    element.scrollTop = options.top ?? element.scrollTop;
    element.scrollLeft = options.left ?? element.scrollLeft;
    element.dispatchEvent(new Event('scroll'));
  }) as unknown as typeof element.scrollTo;
  document.body.append(element);
  return element;
}

describe('createVirtualScroll', () => {
  beforeEach(() => {
    globalThis.ResizeObserver = class ResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
  });

  it('mounts, renders and updates the snapshot from scroll events', async () => {
    const container = makeContainer();
    const engine = createVirtualScroll({
      items,
      itemSize: 50,
      container,
      hostRef: container,
    });
    const listener = vi.fn();
    const unsubscribe = engine.subscribe(listener);
    engine.mount();

    expect(engine.getSnapshot().totalHeight).toBe(5000);
    expect(engine.getSnapshot().renderedItems.length).toBeGreaterThan(0);
    const first = engine.getSnapshot();

    container.scrollTop = 1000;
    container.dispatchEvent(new Event('scroll'));
    const snapshot = engine.getSnapshot();
    expect(snapshot.scrollDetails.scrollOffset.y).toBe(1000);
    expect(snapshot.renderedItems.some((item) => item.index === 20)).toBe(true);
    expect(snapshot).not.toBe(first);
    await Promise.resolve();
    expect(listener).toHaveBeenCalled();

    unsubscribe();
    engine.unmount();
    container.remove();
  });

  it('pushes props, scrolls programmatically and measures items', () => {
    const container = makeContainer();
    const engine = createVirtualScroll({
      items,
      itemSize: 50,
      container,
      hostRef: container,
    });
    engine.mount();

    engine.updateProps({
      items: items.slice(0, 10),
      itemSize: 50,
      container,
      hostRef: container,
    });
    expect(engine.getSnapshot().renderedItems).toHaveLength(10);

    engine.scrollToIndex(4, null, { align: 'start', behavior: 'auto' });
    expect(container.scrollTo).toHaveBeenCalled();
    expect(engine.scrollDetails.value.currentIndex).toBeGreaterThanOrEqual(0);

    engine.scrollToOffset(0, 100);
    expect(engine.scrollDetails.value.scrollOffset.y).toBeGreaterThanOrEqual(0);

    engine.updateItemSize(0, 500, 80, container);
    engine.updateItemSizes([
      { index: 1, inlineSize: 500, blockSize: 60 },
    ]);
    engine.refresh();
    engine.stopProgrammaticScroll();
    engine.handleScrollCorrection(1, 2);
    engine.updateHostOffset();
    engine.updateDirection();

    engine.unmount();
    container.remove();
  });

  it('reads a fresh snapshot when the host has no version counter', () => {
    const reactivity = new DefaultReactivity();
    // Simulate a host without `getVersion` (the method lives on the prototype).
    Object.defineProperty(reactivity, 'getVersion', { value: undefined });
    const engine = createVirtualScroll({ items, itemSize: 50 }, [], { reactivity });
    const first = engine.getSnapshot();
    const second = engine.getSnapshot();
    expect(second).not.toBe(first);
    expect(second.totalHeight).toBe(5000);
  });

  it('falls back to a no-op subscription when the host has none', () => {
    const reactivity = new DefaultReactivity();
    // Simulate a host without `subscribe` (the method lives on the prototype).
    Object.defineProperty(reactivity, 'subscribe', { value: undefined });
    const engine = createVirtualScroll({ items, itemSize: 50 }, [], { reactivity });
    const unsubscribe = engine.subscribe(() => {});
    expect(typeof unsubscribe).toBe('function');
    unsubscribe();
  });

  it('supports horizontal and grid modes', () => {
    const container = makeContainer();
    const horizontal = createVirtualScroll({
      items,
      direction: 'horizontal',
      itemSize: 100,
      container,
      hostRef: container,
    });
    horizontal.mount();
    expect(horizontal.totalWidth.value).toBe(10_000);
    horizontal.unmount();

    const grid = createVirtualScroll({
      items,
      direction: 'both',
      itemSize: 50,
      columnCount: 5,
      columnWidth: 100,
      container,
      hostRef: container,
    });
    grid.mount();
    expect(grid.totalWidth.value).toBe(500);
    expect(grid.totalHeight.value).toBe(5000);
    grid.unmount();
    container.remove();
  });
});
