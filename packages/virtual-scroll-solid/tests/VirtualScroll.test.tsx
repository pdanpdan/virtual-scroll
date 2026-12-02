import { render } from '@solidjs/web';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { VirtualScroll } from '../src/VirtualScroll';
import { VirtualScrollbar } from '../src/VirtualScrollbar';
import { VirtualScrollMasonry } from '../src/VirtualScrollMasonry';
import { VirtualScrollTable } from '../src/VirtualScrollTable';

const items = Array.from({ length: 500 }, (_, index) => ({ id: index, label: `Item ${ index }` }));

let container: HTMLDivElement;
let dispose: (() => void) | undefined;

function flush(): Promise<void> {
  const { promise, resolve } = Promise.withResolvers<void>();
  setTimeout(resolve, 20);
  return promise;
}

function renderedIndices(): number[] {
  return Array.from(container.querySelectorAll<HTMLElement>('[data-index]'))
    .map((element) => Number(element.dataset.index));
}

function pressKey(target: HTMLElement, key: string): void {
  target.dispatchEvent(new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
  }));
}

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  });
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, value: 500 });
  Object.defineProperty(HTMLElement.prototype, 'clientHeight', { configurable: true, value: 360 });
  container = document.createElement('div');
  document.body.append(container);
});

afterEach(() => {
  dispose?.();
  dispose = undefined;
  container.remove();
  vi.unstubAllGlobals();
});

describe('solid adapter', () => {
  it('renders the virtual window and updates its scrollbar', async () => {
    dispose = render(() => (
      <VirtualScroll
        items={items}
        itemSize={40}
        virtualScrollbar
        renderItem={(item) => <div>{item?.label}</div>}
      />
    ), container);

    await flush();
    const host = container.querySelector<HTMLElement>('.virtual-scroll--hide-scrollbar');
    expect(host).not.toBeNull();
    expect(container.querySelector('.virtual-scrollbar-track')).not.toBeNull();
    expect(container.querySelectorAll('[data-index]').length).toBeGreaterThan(0);

    const before = container.querySelector('.virtual-scrollbar-thumb')?.getAttribute('style');
    host!.scrollTop = 4000;
    host!.dispatchEvent(new Event('scroll'));
    await flush();

    expect(container.querySelectorAll('[data-index]').length).toBeGreaterThan(0);
    expect(container.querySelector('.virtual-scrollbar-thumb')?.getAttribute('style')).not.toBe(before);
  });

  it('renders the initial window and moves it on scroll', async () => {
    dispose = render(() => (
      <VirtualScroll
        items={items}
        itemSize={40}
        renderItem={(item) => <div>{item?.label}</div>}
      />
    ), container);

    await flush();
    const host = container.firstElementChild as HTMLElement;
    const initial = renderedIndices();
    expect(initial.length).toBeGreaterThan(0);
    expect(Math.min(...initial)).toBe(0);
    expect(initial.length).toBeLessThan(items.length);

    host.scrollTop = 4000;
    host.dispatchEvent(new Event('scroll'));
    await flush();

    const scrolled = renderedIndices();
    expect(Math.min(...scrolled)).toBeGreaterThan(0);
    expect(scrolled).not.toEqual(initial);
  });

  it('moves the active item with the keyboard and activates it on Enter', async () => {
    const onItemActivate = vi.fn();
    dispose = render(() => (
      <VirtualScroll
        items={items}
        itemSize={40}
        role="listbox"
        keyboardActivation="item"
        onItemActivate={onItemActivate}
        renderItem={(item) => <div>{item?.label}</div>}
      />
    ), container);

    await flush();
    const host = container.firstElementChild as HTMLElement;
    const wrapper = container.querySelector<HTMLElement>('[role="listbox"]');
    expect(wrapper).not.toBeNull();
    expect(wrapper!.getAttribute('aria-activedescendant')).toBeNull();

    pressKey(host, 'ArrowDown');
    await flush();

    const activeId = wrapper!.getAttribute('aria-activedescendant');
    expect(activeId).toMatch(/-item-\d+$/);

    pressKey(host, 'Enter');
    await flush();

    const activeIndex = Number(activeId!.slice(activeId!.lastIndexOf('-item-') + 6));
    expect(onItemActivate).toHaveBeenCalledTimes(1);
    expect(onItemActivate).toHaveBeenCalledWith(activeIndex, items[ activeIndex ]);
  });

  it('applies a sticky position to the header wrapper', async () => {
    dispose = render(() => (
      <VirtualScroll
        items={items}
        itemSize={40}
        stickyHeader
        header={<span>Header content</span>}
        renderItem={(item) => <div>{item?.label}</div>}
      />
    ), container);

    await flush();
    const label = Array.from(container.querySelectorAll('span'))
      .find((element) => element.textContent === 'Header content');
    expect(label).toBeDefined();
    expect(label!.parentElement?.style.position).toBe('sticky');
  });

  it('renders a standalone scrollbar', () => {
    dispose = render(() => (
      <VirtualScrollbar axis="vertical" totalSize={1000} position={100} viewportSize={300} />
    ), container);
    expect(container.querySelector('.virtual-scrollbar-track')).not.toBeNull();
    expect(container.querySelector('.virtual-scrollbar-thumb')).not.toBeNull();
  });

  it('renders table rows and a virtual scrollbar', async () => {
    dispose = render(() => (
      <VirtualScrollTable
        items={items}
        itemSize={40}
        virtualScrollbar
        renderItem={(item) => <td>{item?.label}</td>}
      />
    ), container);

    await flush();
    expect(container.querySelectorAll('tr[data-index]').length).toBeGreaterThan(0);
    expect(container.querySelector('.virtual-scrollbar-track')).not.toBeNull();
    expect(container.querySelector('.virtual-scrollbar-thumb')).not.toBeNull();
  });

  it('renders masonry cards', async () => {
    dispose = render(() => (
      <VirtualScrollMasonry
        items={items}
        itemHeight={() => 100}
        targetColumnWidth={200}
        renderItem={(slot) => <div>{slot.item?.label}</div>}
      />
    ), container);

    await flush();
    expect(container.querySelectorAll('[data-index]').length).toBeGreaterThan(0);
    expect(container.textContent).toContain('Item 0');
  });
});
