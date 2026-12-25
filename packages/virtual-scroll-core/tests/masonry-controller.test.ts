/* global ScrollToOptions */
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createVirtualScrollMasonryComponent } from '../src/default-controllers';
import { nextTick } from '../src/reactivity';

const items = Array.from({ length: 100 }, (_, index) => index);

function oracle(_item: number | undefined, index: number, width: number): number {
  return 60 + (index % 3) * 20 + (width % 40);
}

function makeHost(width = 500, height = 500) {
  const element = document.createElement('div');
  Object.defineProperty(element, 'clientWidth', { configurable: true, value: width });
  Object.defineProperty(element, 'clientHeight', { configurable: true, value: height });
  Object.defineProperty(element, 'scrollWidth', { configurable: true, value: width });
  Object.defineProperty(element, 'scrollHeight', { configurable: true, value: height });
  element.scrollTo = vi.fn((options: ScrollToOptions) => {
    element.scrollTop = options.top ?? element.scrollTop;
    element.dispatchEvent(new Event('scroll'));
  }) as unknown as typeof element.scrollTo;
  document.body.append(element);
  return element;
}

function makeMasonry(overrides: Record<string, unknown> = {}) {
  const host = makeHost();
  const controller = createVirtualScrollMasonryComponent({
    props: {
      items,
      itemHeight: oracle,
      ...overrides,
    },
    containerId: 'masonry-test',
  });
  controller.setHost(host);
  controller.mount();
  return { controller, host };
}

describe('createVirtualScrollMasonryComponent', () => {
  beforeEach(() => {
    globalThis.ResizeObserver = class ResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
  });

  it('renders canonical cards, geometry and ARIA roles', async () => {
    const { controller, host } = makeMasonry();
    await nextTick();
    await nextTick();

    const snapshot = controller.getSnapshot();
    expect(snapshot.containerId).toBe('masonry-test');
    expect(snapshot.renderedCards.length).toBeGreaterThan(0);
    expect(snapshot.columns).toBeGreaterThan(0);
    expect(snapshot.totalHeight).toBeGreaterThan(0);
    expect(snapshot.wrapperStyle.blockSize).toBe(`${ snapshot.totalHeight }px`);
    expect(snapshot.wrapperRole).toBe('list');
    expect(snapshot.itemRole).toBe('listitem');
    expect(snapshot.containerRole).toBeUndefined();
    expect(snapshot.getCardStyle(snapshot.renderedCards[ 0 ]!).transform).toContain('translate');

    controller.unmount();
    host.remove();
  });

  it('adapts roles and measures cards in measured mode', async () => {
    const { controller, host } = makeMasonry({
      measuredHeights: true,
      role: 'grid',
      itemHeight: () => 100,
    });
    await nextTick();
    const card = document.createElement('div');
    card.dataset.index = '0';
    Object.defineProperty(card, 'offsetHeight', { configurable: true, value: 140 });
    controller.setCardRef(card, 0);
    controller.setCardRef(card, 0);
    controller.setCardRef(null, 0);

    const snapshot = controller.getSnapshot();
    expect(snapshot.wrapperRole).toBe('grid');
    expect(snapshot.itemRole).toBe('row');
    expect(snapshot.getCardStyle(snapshot.renderedCards[ 0 ]!).minHeight).toBeDefined();

    controller.setCardRef(null, 99);
    controller.unmount();
    host.remove();
  });

  it('exposes a scrollbar and scroll APIs', async () => {
    const { controller, host } = makeMasonry({ virtualScrollbar: true, ariaLabel: 'Cards' });
    await nextTick();
    await nextTick();

    const snapshot = controller.getSnapshot();
    expect(snapshot.containerRole).toBe('region');
    expect(snapshot.rootAriaProps[ 'aria-label' ]).toBe('Cards');
    expect(snapshot.scrollbar?.axis).toBe('vertical');
    expect(snapshot.scrollbar?.trackClass).toContain('virtual-scrollbar-track');

    const track = document.createElement('div');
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
    const click = new MouseEvent('mousedown', { clientY: 10 });
    Object.defineProperty(click, 'currentTarget', { value: track });
    Object.defineProperty(click, 'target', { value: track });
    snapshot.scrollbar?.onTrackClick(click);
    expect(host.scrollTo).toHaveBeenCalled();

    controller.scrollToIndex(5);
    controller.scrollToOffset(20);
    controller.refresh();
    controller.updateProps({ items, itemHeight: oracle });

    controller.unmount();
    host.remove();
  });

  it('renders no scrollbar when the content fits', async () => {
    const { controller, host } = makeMasonry({
      items: items.slice(0, 2),
      virtualScrollbar: true,
      itemHeight: () => 10,
    });
    await nextTick();
    await nextTick();
    expect(controller.getSnapshot().scrollbar).toBeNull();
    controller.unmount();
    host.remove();
  });
});
