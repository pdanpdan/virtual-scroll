import type { Root } from 'react-dom/client';

import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { VirtualScroll } from '../src/VirtualScroll';
import { VirtualScrollbar } from '../src/VirtualScrollbar';
import { VirtualScrollMasonry } from '../src/VirtualScrollMasonry';
import { VirtualScrollTable } from '../src/VirtualScrollTable';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean; }).IS_REACT_ACT_ENVIRONMENT = true;

const items = Array.from({ length: 500 }, (_, index) => ({ id: index, label: `Item ${ index }` }));

let container: HTMLDivElement;
let root: Root;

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
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

describe('react adapter', () => {
  it('renders the virtual window and its scrollbar', async () => {
    await act(async () => {
      root.render(
        <VirtualScroll
          items={items}
          itemSize={40}
          virtualScrollbar
          style={{ blockSize: 360 }}
          renderItem={(item) => <div>{item?.label}</div>}
        />,
      );
    });

    const host = container.querySelector<HTMLElement>('.virtual-scroll--hide-scrollbar');
    expect(host).not.toBeNull();
    expect(container.querySelector('.virtual-scrollbar-track')).not.toBeNull();
    expect(container.querySelectorAll('[data-index]').length).toBeGreaterThan(0);

    const before = container.querySelector('.virtual-scrollbar-thumb')?.getAttribute('style');
    await act(async () => {
      host!.scrollTop = 4000;
      host!.dispatchEvent(new Event('scroll'));
    });
    const after = container.querySelector('.virtual-scrollbar-thumb')?.getAttribute('style');

    expect(container.querySelectorAll('[data-index]').length).toBeGreaterThan(0);
    expect(after).not.toBe(before);
  });

  it('renders a standalone scrollbar', async () => {
    await act(async () => {
      root.render(
        <VirtualScrollbar axis="vertical" totalSize={1000} position={100} viewportSize={300} />,
      );
    });
    expect(container.querySelector('.virtual-scrollbar-track')).not.toBeNull();
    expect(container.querySelector('.virtual-scrollbar-thumb')).not.toBeNull();
  });
});

describe('react adapter features', () => {
  it('keeps the window in sync while scrolling', async () => {
    await act(async () => {
      root.render(
        <VirtualScroll items={items} itemSize={40} style={{ blockSize: 360 }} renderItem={(item) => <div>{item?.label}</div>} />,
      );
    });
    const host = container.querySelector<HTMLElement>('[id^="vs-"]')!;
    const firstIndex = () => Number(container.querySelector('[data-index]')?.getAttribute('data-index'));
    expect(firstIndex()).toBe(0);

    await act(async () => {
      host.scrollTop = 4000;
      host.dispatchEvent(new Event('scroll'));
    });
    expect(firstIndex()).toBeGreaterThan(50);
  });

  it('navigates items with the keyboard and emits activation', async () => {
    const onItemActivate = vi.fn();
    await act(async () => {
      root.render(
        <VirtualScroll
          items={items}
          itemSize={40}
          role="listbox"
          ariaLabel="Results"
          onItemActivate={onItemActivate}
          renderItem={(item) => <div>{item?.label}</div>}
        />,
      );
    });
    const host = container.querySelector<HTMLElement>('[role="region"]')!;
    expect(host).not.toBeNull();
    const wrapper = container.querySelector('[role="listbox"]')!;

    await act(async () => {
      host.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    });
    expect(wrapper.getAttribute('aria-activedescendant')).toContain('-item-0');

    await act(async () => {
      host.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    });
    expect(onItemActivate).toHaveBeenCalledWith(0, items[ 0 ]);
  });

  it('renders the requested container, wrapper and item tags', async () => {
    await act(async () => {
      root.render(
        <VirtualScroll
          items={items}
          itemSize={40}
          containerTag="section"
          wrapperTag="ul"
          itemTag="li"
          renderItem={(item) => <div>{item?.label}</div>}
        />,
      );
    });
    expect(container.querySelector('section[role="region"], section')).not.toBeNull();
    expect(container.querySelector('ul[role="list"]')).not.toBeNull();
    expect(container.querySelector('ul li[data-index]')).not.toBeNull();
  });

  it('renders a sticky header with the controller style', async () => {
    await act(async () => {
      root.render(
        <VirtualScroll
          items={items}
          itemSize={40}
          stickyHeader
          header={<div>Header</div>}
          renderItem={(item) => <div>{item?.label}</div>}
        />,
      );
    });
    const header = container.querySelector<HTMLElement>('[style*="sticky"]');
    expect(header).not.toBeNull();
    expect(header!.style.position).toBe('sticky');
  });

  it('renders table rows and a virtual scrollbar', async () => {
    await act(async () => {
      root.render(
        <VirtualScrollTable
          items={items}
          itemSize={40}
          flowTable
          virtualScrollbar
          header={(
            <tr>
              <th>#</th>
              <th>Name</th>
            </tr>
          )}
          renderItem={(item, slot) => (
            <>
              <td>{slot.index}</td>
              <td>{item?.label}</td>
            </>
          )}
        />,
      );
    });
    expect(container.querySelectorAll('tbody [data-index]').length).toBeGreaterThan(0);
    expect(container.querySelector('.virtual-scrollbar-track')).not.toBeNull();
  });

  it('renders masonry cards', async () => {
    await act(async () => {
      root.render(
        <VirtualScrollMasonry
          items={items}
          itemHeight={(item) => 40 + ((item?.id ?? 0) % 4) * 20}
          targetColumnWidth={120}
          style={{ blockSize: 360 }}
          renderItem={(card) => <div>{card.item?.label}</div>}
        />,
      );
    });
    expect(container.querySelectorAll('[data-index]').length).toBeGreaterThan(0);
  });
});
