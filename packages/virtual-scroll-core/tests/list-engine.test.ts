/* global ResizeObserverCallback, ScrollToOptions */
import type { VirtualListProps } from '../src/list-engine';
import type { ReactivityInstance } from '../src/reactivity-ambient';

import { afterEach, describe, expect, it, vi } from 'vitest';

import { DefaultReactivity } from '../src/default-reactivity';
import { createVirtualList } from '../src/list';
import { createListEngine } from '../src/list-engine';

interface EntryInit {
  target: Element;
  borderBoxSize?: readonly { blockSize?: number; inlineSize?: number; }[] | undefined;
  blockSize?: number;
  inlineSize?: number;
}

class MockResizeObserver {
  static instances: MockResizeObserver[] = [];
  readonly targets = new Set<Element>();
  readonly callback: ResizeObserverCallback;

  constructor(callback: ResizeObserverCallback) {
    this.callback = callback;
    MockResizeObserver.instances.push(this);
  }

  observe(target: Element): void {
    this.targets.add(target);
  }

  unobserve(target: Element): void {
    this.targets.delete(target);
  }

  disconnect(): void {
    this.targets.clear();
  }

  trigger(entries: EntryInit[]): void {
    this.callback(entries as unknown as ResizeObserverEntry[], this as unknown as ResizeObserver);
  }
}

const cleanups: Array<() => void> = [];

function makeElement(initial: { scrollTop?: number; scrollLeft?: number; clientHeight?: number; clientWidth?: number; offsetHeight?: number; offsetWidth?: number; withScrollTo?: boolean; } = {}) {
  const element = document.createElement('div');
  let scrollTop = initial.scrollTop ?? 0;
  let scrollLeft = initial.scrollLeft ?? 0;
  Object.defineProperties(element, {
    scrollTop: {
      configurable: true,
      get: () => scrollTop,
      set: (value: number) => {
        scrollTop = value;
      },
    },
    scrollLeft: {
      configurable: true,
      get: () => scrollLeft,
      set: (value: number) => {
        scrollLeft = value;
      },
    },
    clientHeight: { configurable: true, value: initial.clientHeight ?? 0 },
    clientWidth: { configurable: true, value: initial.clientWidth ?? 0 },
    offsetHeight: { configurable: true, value: initial.offsetHeight ?? 0 },
    offsetWidth: { configurable: true, value: initial.offsetWidth ?? 0 },
  });
  const scrollTo = vi.fn((options: ScrollToOptions) => {
    if (options.top !== undefined) {
      element.scrollTop = options.top;
    }
    if (options.left !== undefined) {
      element.scrollLeft = options.left;
    }
  });
  if (initial.withScrollTo !== false) {
    element.scrollTo = scrollTo as unknown as typeof element.scrollTo;
  }
  return { element, scrollTo };
}

function setupEngine<T>(props: VirtualListProps<T>) {
  const reactivity = new DefaultReactivity();
  const engine = createListEngine(props, reactivity);
  let mounted = false;
  const mount = () => {
    reactivity.mount!();
    mounted = true;
  };
  const unmount = () => {
    reactivity.unmount!();
    mounted = false;
  };
  cleanups.push(() => {
    if (mounted) {
      reactivity.unmount!();
    }
  });
  return { engine, reactivity, mount, unmount };
}

afterEach(() => {
  for (const cleanup of cleanups.splice(0)) {
    cleanup();
  }
  vi.useRealTimers();
  vi.unstubAllGlobals();
  MockResizeObserver.instances = [];
  document.body.innerHTML = '';
});

describe('createListEngine - fixed size', () => {
  it('computes total size, range, offsets, buffers and padding', () => {
    const container = makeElement({ clientHeight: 200 });
    const items = Array.from({ length: 100 }, (_, index) => `item-${ index }`);
    const { engine, mount } = setupEngine({
      items,
      itemSize: 40,
      gap: 10,
      paddingStart: 5,
      paddingEnd: 7,
      bufferBefore: 1,
      bufferAfter: 2,
      container: container.element,
    });

    mount();
    expect(engine.viewportSize.value).toBe(200);
    expect(engine.scrollOffset.value).toBe(0);
    expect(engine.totalSize.value).toBe(5 + 7 + (100 * 50 - 10));
    expect(engine.range.value).toEqual({ start: 0, end: 6 });
    expect(engine.renderedItems.value).toHaveLength(6);
    expect(engine.renderedItems.value[ 0 ]).toEqual({
      index: 0,
      item: 'item-0',
      offset: 5,
      size: 40,
    });
    expect(engine.renderedItems.value[ 1 ]).toEqual({
      index: 1,
      item: 'item-1',
      offset: 55,
      size: 40,
    });
  });

  it('updates range on scroll and tracks isScrolling idle state', () => {
    vi.useFakeTimers();
    vi.stubGlobal('ResizeObserver', MockResizeObserver);
    const container = makeElement({ clientHeight: 200 });
    const items = Array.from({ length: 100 }, (_, index) => index);
    const { engine, mount } = setupEngine({
      items,
      itemSize: 40,
      gap: 10,
      paddingStart: 5,
      bufferBefore: 1,
      bufferAfter: 2,
      container: container.element,
    });
    mount();

    container.element.scrollTop = 205;
    container.element.dispatchEvent(new Event('scroll'));
    expect(engine.scrollOffset.value).toBe(205);
    expect(engine.isScrolling.value).toBe(true);
    expect(engine.range.value).toEqual({ start: 3, end: 10 });
    expect(engine.renderedItems.value.map((row) => row.index)).toEqual([ 3, 4, 5, 6, 7, 8, 9 ]);

    // A second scroll resets the idle timer.
    vi.advanceTimersByTime(100);
    container.element.dispatchEvent(new Event('scroll'));
    vi.advanceTimersByTime(100);
    expect(engine.isScrolling.value).toBe(true);
    vi.advanceTimersByTime(50);
    expect(engine.isScrolling.value).toBe(false);

    // Element resize observer keeps the viewport in sync.
    const observer = MockResizeObserver.instances.at(-1)!;
    expect(observer.targets.has(container.element)).toBe(true);
    Object.defineProperty(container.element, 'clientHeight', { configurable: true, value: 420 });
    observer.trigger([
      { target: container.element },
    ]);
    expect(engine.viewportSize.value).toBe(420);
  });

  it('handles empty lists, invalid scroll targets and clamping', () => {
    const container = makeElement({ clientHeight: 200 });
    const { engine, mount } = setupEngine<number>({
      items: [],
      itemSize: 40,
      paddingStart: 5,
      paddingEnd: 7,
      container: container.element,
    });
    mount();
    expect(engine.totalSize.value).toBe(12);
    expect(engine.range.value).toEqual({ start: 0, end: 0 });
    expect(engine.renderedItems.value).toEqual([]);
    engine.scrollToIndex(4);
    expect(container.scrollTo).not.toHaveBeenCalled();

    const second = makeElement({ clientHeight: 100 });
    const list = setupEngine({
      items: Array.from({ length: 10 }, (_, index) => index),
      itemSize: 40,
      container: second.element,
    });
    list.mount();
    list.engine.scrollToOffset(-50);
    expect(list.engine.scrollOffset.value).toBe(0);
    expect(second.scrollTo).toHaveBeenLastCalledWith({ behavior: 'auto', top: 0 });
    list.engine.scrollToOffset(10000, { behavior: 'smooth' });
    expect(list.engine.scrollOffset.value).toBe(400 - 100);
    expect(second.scrollTo).toHaveBeenLastCalledWith({ behavior: 'smooth', top: 300 });
  });

  it('supports horizontal scrolling and custom scrollTo fallbacks', () => {
    const container = makeElement({ clientWidth: 120, withScrollTo: false });
    const { engine, mount } = setupEngine({
      items: [ 'a', 'b', 'c', 'd', 'e' ],
      itemSize: 50,
      direction: 'horizontal',
      container: container.element,
    });
    mount();
    expect(engine.totalSize.value).toBe(250);
    engine.scrollToOffset(75);
    expect(engine.scrollOffset.value).toBe(75);
    expect(container.element.scrollLeft).toBe(75);

    container.element.scrollLeft = 120;
    container.element.dispatchEvent(new Event('scroll'));
    expect(engine.scrollOffset.value).toBe(120);
    expect(engine.renderedItems.value.map((row) => row.index)).toEqual([ 2, 3, 4 ]);
  });

  it('supports scrollToIndex with every alignment and default option handling', () => {
    const container = makeElement({ clientHeight: 200 });
    const list = setupEngine({
      items: Array.from({ length: 100 }, (_, index) => index),
      itemSize: 40,
      container: container.element,
    });
    list.mount();
    list.engine.scrollToIndex(-4);
    expect(list.engine.scrollOffset.value).toBe(0);
    list.engine.scrollToIndex(9999);
    expect(list.engine.scrollOffset.value).toBe(3800);

    list.engine.scrollToOffset(300);
    list.engine.scrollToIndex(2, { align: 'start' });
    expect(list.engine.scrollOffset.value).toBe(80);
    list.engine.scrollToIndex(2, { align: 'center' });
    expect(list.engine.scrollOffset.value).toBe(0);
    list.engine.scrollToIndex(3, { align: 'end' });
    expect(list.engine.scrollOffset.value).toBe(0);
    list.engine.scrollToIndex(3, { align: 'start', behavior: 'smooth' });
    expect(list.engine.scrollOffset.value).toBe(120);
    expect(container.scrollTo).toHaveBeenLastCalledWith({ behavior: 'smooth', top: 120 });

    // auto: before current offset, within viewport, past the viewport end, default options.
    list.engine.scrollToOffset(300);
    list.engine.scrollToIndex(1, { align: 'auto' });
    expect(list.engine.scrollOffset.value).toBe(40);
    list.engine.scrollToIndex(9, { align: 'auto' });
    expect(list.engine.scrollOffset.value).toBe(200);
    list.engine.scrollToIndex(20, { align: 'auto' });
    expect(list.engine.scrollOffset.value).toBe(640);
    list.engine.scrollToOffset(0);
    list.engine.scrollToIndex(4);
    expect(list.engine.scrollOffset.value).toBe(0);
    list.engine.scrollToIndex(5);
    expect(list.engine.scrollOffset.value).toBe(40);
  });

  it('ignores size updates in the fixed fast path and tracks prop changes', () => {
    const { engine, mount } = setupEngine({
      items: [ 'a', 'b', 'c' ],
      itemSize: 30,
    });
    mount();
    engine.updateItemSize(1, 100);
    expect(engine.totalSize.value).toBe(90);
    engine.updateProps({
      items: [ 'a', 'b', 'c', 'd' ],
      itemSize: 30,
      gap: 5,
      paddingStart: 2,
      paddingEnd: 3,
      bufferBefore: 1,
      bufferAfter: 1,
    });
    expect(engine.totalSize.value).toBe(2 + 3 + (4 * 35 - 5));
    expect(engine.renderedItems.value.map((row) => row.offset)).toEqual([ 2, 37, 72, 107 ]);
    // Numeric itemSize <= 0 falls back to the dynamic default size.
    engine.updateProps({
      items: [ 'a', 'b' ],
      itemSize: 0,
    });
    expect(engine.totalSize.value).toBe(100);
  });
});

describe('createListEngine - dynamic size', () => {
  it('uses default and function item sizes with gaps and padding', () => {
    const container = makeElement({ clientHeight: 100 });
    const defaults = setupEngine({
      items: Array.from({ length: 10 }, (_, index) => index),
      defaultItemSize: 30,
      gap: 5,
      paddingStart: 2,
      paddingEnd: 3,
      container: container.element,
    });
    defaults.mount();
    expect(defaults.engine.totalSize.value).toBe(350);
    expect(defaults.engine.renderedItems.value.map((row) => [ row.index, row.offset, row.size ])).toEqual([
      [ 0, 2, 30 ],
      [ 1, 37, 30 ],
      [ 2, 72, 30 ],
    ]);

    const dynamic = setupEngine({
      items: [ 'a', 'b', 'c', 'd' ],
      itemSize: (_item, index) => 20 + index * 10,
      paddingStart: 4,
      container: container.element,
    });
    dynamic.mount();
    expect(dynamic.engine.totalSize.value).toBe(4 + 20 + 30 + 40 + 50);
    expect(dynamic.engine.renderedItems.value.map((row) => row.offset)).toEqual([ 4, 24, 54, 94 ]);

    // itemSize null uses the fallback default.
    const emptyDefault = setupEngine({ items: [] as number[], itemSize: null, defaultItemSize: 25 });
    expect(emptyDefault.engine.totalSize.value).toBe(0);
    emptyDefault.engine.updateProps({
      items: [ 1, 2 ],
      itemSize: null,
      defaultItemSize: 25,
    });
    expect(emptyDefault.engine.totalSize.value).toBe(50);
  });

  it('scrolls through dynamic items and scrollToIndex uses prefix sums', () => {
    const container = makeElement({ clientHeight: 100 });
    const { engine, mount } = setupEngine({
      items: [ 'a', 'b', 'c', 'd', 'e', 'f' ],
      itemSize: (_item, index) => 40 + index * 10,
      gap: 5,
      container: container.element,
    });
    mount();
    // Sizes: 40,50,60,70,80,90 with 5px gaps => stride 45,55,65,75,85,95.
    engine.scrollToOffset(150);
    expect(engine.range.value.start).toBe(2);
    engine.scrollToIndex(4, { align: 'center' });
    expect(engine.scrollOffset.value).toBeGreaterThan(0);
    engine.scrollToIndex(2, { align: 'end' });
    expect(engine.scrollOffset.value).toBe(60);
    engine.scrollToIndex(2, { align: 'start', behavior: 'smooth' });
    expect(container.scrollTo).toHaveBeenLastCalledWith({ behavior: 'smooth', top: 100 });

    // A scroll inside the gap/buffer still resolves a lower bound safely.
    engine.scrollToOffset(0);
    engine.scrollToIndex(5, { align: 'auto' });
    expect(engine.scrollOffset.value).toBeGreaterThan(0);
  });

  it('handles dynamic range boundaries and measured element sizes', () => {
    const container = makeElement({ clientHeight: 100 });
    const { engine, mount } = setupEngine({
      items: [ 'a', 'b', 'c', 'd', 'e', 'f' ],
      defaultItemSize: 50,
      container: container.element,
      bufferBefore: 1,
      bufferAfter: 1,
    });
    mount();
    // Scroll to a non-boundary position to exercise partial visibility.
    engine.scrollToOffset(10);
    expect(engine.renderedItems.value[ 0 ]?.index).toBe(0);

    container.element.scrollTop = 55;
    container.element.dispatchEvent(new Event('scroll'));
    expect(engine.range.value.start).toBe(0);
    expect(engine.range.value.end).toBeGreaterThan(2);

    // Exact boundary scroll to the start of the second item.
    container.element.scrollTop = 50;
    container.element.dispatchEvent(new Event('scroll'));
    expect(engine.range.value.start).toBe(0);
  });

  it('updates measured sizes, corrects scroll above the viewport and ignores bad input', () => {
    const container = makeElement({ clientHeight: 100 });
    const { engine, mount } = setupEngine({
      items: Array.from({ length: 20 }, (_, index) => index),
      defaultItemSize: 50,
      container: container.element,
    });
    mount();
    engine.scrollToOffset(200);
    expect(engine.range.value.start).toBe(4);

    engine.updateItemSize(-1, 80);
    engine.updateItemSize(25, 80);
    engine.updateItemSize(1, 0);
    engine.updateItemSize(1, 50);
    engine.updateItemSize(1, 80);
    expect(engine.totalSize.value).toBe(1000 + 30);
    expect(engine.scrollOffset.value).toBe(230);
    expect(container.scrollTo).toHaveBeenLastCalledWith({ behavior: 'auto', top: 230 });

    const item = engine.renderedItems.value.find((row) => row.index === 5)!;
    engine.updateItemSize(5, 65);
    expect(engine.renderedItems.value.find((row) => row.index === 5)?.size).toBe(65);
    expect(item.index).toBe(5);
    engine.updateItemSize(5, 65);
    expect(engine.totalSize.value).toBe(1045);
  });

  it('rebuilds the dynamic layout when props change and switches between fixed and dynamic', () => {
    const { engine } = setupEngine({
      items: [ 'a', 'b' ],
      itemSize: (item, index) => (item === 'a'
        ? 10
        : 20) + index,
      defaultItemSize: 30,
      gap: 2,
      bufferAfter: 10,
    });
    expect(engine.totalSize.value).toBe(33);
    expect(engine.renderedItems.value.map((row) => row.size)).toEqual([ 10, 21 ]);

    // Same array reference with a changed length triggers a rebuild.
    const items = [ 'a', 'b' ];
    const props = {
      items,
      itemSize: (item: string, index: number) => (item === 'a'
        ? 10
        : 20) + index,
      defaultItemSize: 30,
      gap: 2,
      bufferAfter: 10,
    };
    engine.updateProps(props);
    items.push('c');
    engine.updateProps({ ...props, items });
    expect(engine.renderedItems.value.map((row) => row.size)).toEqual([ 10, 21, 22 ]);

    engine.updateProps({
      items,
      defaultItemSize: 40,
      gap: 0,
      bufferAfter: 10,
    });
    expect(engine.renderedItems.value.map((row) => row.size)).toEqual([ 40, 40, 40 ]);
    engine.updateProps({
      items,
      defaultItemSize: 40,
      gap: 3,
      paddingStart: 1,
      bufferAfter: 10,
    });
    expect(engine.totalSize.value).toBe(1 + 120 + 6);

    // Switching to fixed drops the dynamic layout; switching back rebuilds it.
    engine.updateProps({ items, itemSize: 25, bufferAfter: 10 });
    expect(engine.totalSize.value).toBe(75);
    engine.updateProps({ items, bufferAfter: 10 });
    expect(engine.totalSize.value).toBe(150);
  });

  it('attaches to window when no container is given, including horizontal viewport metrics', () => {
    vi.stubGlobal('ResizeObserver', MockResizeObserver);
    const addEventListener = vi.spyOn(window, 'addEventListener');
    const removeEventListener = vi.spyOn(window, 'removeEventListener');
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 400 });
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 600 });
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 20 });
    Object.defineProperty(window, 'scrollX', { configurable: true, value: 30 });
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

    const { engine, mount, unmount } = setupEngine({
      items: Array.from({ length: 20 }, (_, index) => index),
      itemSize: 50,
    });
    mount();
    expect(engine.viewportSize.value).toBe(400);
    expect(engine.scrollOffset.value).toBe(20);
    expect(addEventListener).toHaveBeenCalledWith('scroll', expect.any(Function), { passive: true });
    expect(addEventListener).toHaveBeenCalledWith('resize', expect.any(Function));

    engine.updateProps({
      items: Array.from({ length: 20 }, (_, index) => index),
      itemSize: 50,
      direction: 'horizontal',
    });
    engine.refresh();
    expect(engine.viewportSize.value).toBe(600);
    expect(engine.scrollOffset.value).toBe(30);
    engine.scrollToOffset(40);
    expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ left: 40 }));

    // Window resize event refreshes metrics.
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 500 });
    window.dispatchEvent(new Event('resize'));
    expect(engine.viewportSize.value).toBe(600);

    unmount();
    expect(removeEventListener).toHaveBeenCalledWith('scroll', expect.any(Function));
    expect(removeEventListener).toHaveBeenCalledWith('resize', expect.any(Function));
    scrollTo.mockRestore();
    addEventListener.mockRestore();
    removeEventListener.mockRestore();
  });

  it('reattaches listeners when the container prop changes after mount', async () => {
    vi.stubGlobal('ResizeObserver', MockResizeObserver);
    const first = makeElement({ clientHeight: 120 });
    const second = makeElement({ clientHeight: 240 });
    const { engine, mount } = setupEngine({
      items: [ 'a', 'b', 'c' ],
      itemSize: 40,
      container: first.element,
    });
    // Updating before mount must not attach listeners.
    engine.updateProps({
      items: [ 'a', 'b', 'c' ],
      itemSize: 40,
      container: second.element,
    });
    await Promise.resolve();
    mount();
    expect(engine.viewportSize.value).toBe(240);

    engine.updateProps({
      items: [ 'a', 'b', 'c' ],
      itemSize: 40,
      container: first.element,
    });
    await Promise.resolve();
    expect(engine.viewportSize.value).toBe(120);
    first.element.scrollTop = 40;
    first.element.dispatchEvent(new Event('scroll'));
    expect(engine.scrollOffset.value).toBe(40);
  });

  it('supports hostRef containers and element ResizeObserver fallbacks', () => {
    vi.stubGlobal('ResizeObserver', MockResizeObserver);
    const host = makeElement({ clientHeight: 110 });
    const { engine, mount } = setupEngine({
      items: [ 'a', 'b', 'c' ],
      itemSize: 40,
      hostRef: host.element,
    });
    mount();
    expect(engine.viewportSize.value).toBe(110);
    const observer = MockResizeObserver.instances.at(-1)!;
    Object.defineProperty(host.element, 'clientHeight', { configurable: true, value: 180 });
    observer.trigger([
      { target: host.element },
    ]);
    expect(engine.viewportSize.value).toBe(180);
  });

  it('mounts without ResizeObserver and without a DOM target', () => {
    vi.stubGlobal('ResizeObserver', undefined);
    const container = makeElement({ clientHeight: 100 });
    const { engine, mount, unmount } = setupEngine({
      items: [ 'a', 'b' ],
      itemSize: 40,
      container: container.element,
    });
    mount();
    expect(engine.viewportSize.value).toBe(100);
    expect(engine.observeElement(container.element, 0)).toBeUndefined();
    engine.observeElement(null, 0);
    unmount();
    expect(engine.viewportSize.value).toBe(100);

    // Without a window there is no DOM target; scroll state stays local.
    vi.stubGlobal('window', undefined);
    const ssr = setupEngine({
      items: [ 'a', 'b', 'c' ],
      itemSize: 50,
    });
    ssr.mount();
    expect(ssr.engine.viewportSize.value).toBe(0);
    expect(ssr.engine.renderedItems.value.map((row) => row.index)).toEqual([ 0 ]);
    ssr.engine.scrollToOffset(100);
    expect(ssr.engine.scrollOffset.value).toBe(100);
    ssr.engine.refresh();
    ssr.unmount();
  });

  it('measures observed elements via ResizeObserver and unobserves stale elements', () => {
    const resultContainer = makeElement({ clientHeight: 200 }).element;
    const items = Array.from({ length: 6 }, (_, index) => index);
    const result = setupEngine({
      items,
      defaultItemSize: 50,
      container: resultContainer,
    });
    result.mount();
    // No ResizeObserver yet -> observation is a no-op.
    result.engine.observeElement(document.body, 0);

    vi.stubGlobal('ResizeObserver', MockResizeObserver);
    const el0 = document.createElement('div');
    const el1 = document.createElement('div');
    const el2 = document.createElement('div');
    const unknown = document.createElement('div');
    Object.defineProperty(el1, 'offsetHeight', { configurable: true, value: 70 });
    Object.defineProperty(el2, 'offsetHeight', { configurable: true, value: 70 });
    Object.defineProperty(el2, 'offsetWidth', { configurable: true, value: 90 });

    result.engine.observeElement(el0, 0);
    result.engine.observeElement(el0, 0); // same element/index
    result.engine.observeElement(el1, 1);
    result.engine.observeElement(el2, 0); // replaces index 0
    result.engine.observeElement(null, 1);
    result.engine.observeElement(null, 1); // already removed
    const observer = MockResizeObserver.instances.at(-1)!;
    expect(observer.targets.size).toBe(1);

    observer.trigger([
      {
        target: el2,
        borderBoxSize: [
          { blockSize: 88 },
        ],
        blockSize: 88,
      },
      {
        target: unknown,
        borderBoxSize: [
          { blockSize: 10 },
        ],
      },
    ]);
    expect(result.engine.totalSize.value).toBe(300 - 50 + 88);

    observer.trigger([
      { target: el2, borderBoxSize: [] },
    ]);
    expect(result.engine.totalSize.value).toBe(300 - 50 + 70);

    // Missing borderBoxSize falls back to offsetHeight.
    observer.trigger([
      { target: el2, borderBoxSize: undefined },
    ]);
    expect(result.engine.totalSize.value).toBe(300 - 50 + 70);

    // Horizontal direction uses inlineSize / offsetWidth.
    result.engine.updateProps({
      items,
      defaultItemSize: 50,
      direction: 'horizontal',
      container: resultContainer,
    });
    observer.trigger([
      {
        target: el2,
        borderBoxSize: [
          { inlineSize: 120 },
        ],
      },
    ]);
    expect(result.engine.totalSize.value).toBe(300 - 50 + 120);
    observer.trigger([
      { target: el2, borderBoxSize: undefined },
    ]);
    expect(result.engine.totalSize.value).toBe(300 - 50 + 90);
  });

  it('handles unmount without mount and refreshes viewport metrics', () => {
    const container = makeElement({ clientHeight: 100, scrollTop: 50 });
    const { engine, unmount } = setupEngine({
      items: [ 'a', 'b', 'c', 'd' ],
      itemSize: 40,
      container: container.element,
    });
    unmount();
    expect(engine.scrollOffset.value).toBe(0);

    const live = setupEngine({
      items: [ 'a', 'b', 'c', 'd' ],
      itemSize: 40,
      container: container.element,
    });
    live.mount();
    Object.defineProperty(container.element, 'clientHeight', { configurable: true, value: 200 });
    container.element.scrollTop = 80;
    live.engine.refresh();
    expect(live.engine.viewportSize.value).toBe(200);
    expect(live.engine.scrollOffset.value).toBe(80);
  });
});

describe('createVirtualList', () => {
  it('caches snapshots by version and wires subscription and lifecycle', async () => {
    const container = makeElement({ clientHeight: 100 });
    const list = createVirtualList({
      items: [ 'a', 'b', 'c' ],
      itemSize: 40,
      container: container.element,
    });
    const snapshot = list.getSnapshot();
    expect(snapshot).toEqual({
      renderedItems: list.renderedItems.value,
      totalSize: 120,
      scrollOffset: 0,
      viewportSize: 0,
      range: { start: 0, end: 1 },
      isScrolling: false,
    });
    expect(list.getSnapshot()).toBe(snapshot);
    const listener = vi.fn();
    const unsubscribe = list.subscribe(listener);
    list.mount();
    expect(list.viewportSize.value).toBe(100);
    list.updateProps({
      items: [ 'a', 'b' ],
      itemSize: 40,
      container: container.element,
    });
    await Promise.resolve();
    expect(listener).toHaveBeenCalled();
    expect(list.getSnapshot()).not.toBe(snapshot);
    unsubscribe();
    list.unmount();
  });

  it('falls back when a custom reactivity omits optional store hooks', () => {
    const base = new DefaultReactivity();
    const lean = new Proxy(base, {
      get(target, property, receiver) {
        if (property === 'getVersion' || property === 'subscribe' || property === 'mount' || property === 'unmount') {
          return undefined;
        }
        return Reflect.get(target, property, receiver);
      },
    }) as ReactivityInstance;
    const list = createVirtualList({
      items: [ 'a', 'b' ],
      itemSize: 30,
    }, { reactivity: lean });
    const first = list.getSnapshot();
    expect(first.totalSize).toBe(60);
    expect(list.getSnapshot()).toBe(first);
    const unsubscribe = list.subscribe(() => {});
    expect(unsubscribe).toBeTypeOf('function');
    unsubscribe();
    list.mount();
    list.unmount();
  });
});
