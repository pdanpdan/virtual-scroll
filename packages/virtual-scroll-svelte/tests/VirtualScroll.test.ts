import { flushSync, mount, tick, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import VirtualScroll from '../src/VirtualScroll.svelte';
import VirtualScrollMasonry from '../src/VirtualScrollMasonry.svelte';
import VirtualScrollTable from '../src/VirtualScrollTable.svelte';

const items = Array.from({ length: 500 }, (_, index) => ({ id: index, label: `Item ${ index }` }));

let mounted: Array<{ destroy: () => void; container: HTMLDivElement; }>;

beforeEach(() => {
  mounted = [];
  vi.stubGlobal('ResizeObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  });
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, value: 500 });
  Object.defineProperty(HTMLElement.prototype, 'clientHeight', { configurable: true, value: 360 });
  const style = document.createElement('style');
  style.textContent = '.virtual-scroll--hide-scrollbar { block-size: 360px; inline-size: 500px; }';
  document.head.append(style);
});

afterEach(() => {
  for (const { destroy } of mounted) {
    destroy();
  }
  for (const { container } of mounted) {
    container.remove();
  }
  mounted = [];
  document.head.innerHTML = '';
  vi.unstubAllGlobals();
});

async function settle(): Promise<void> {
  await tick();
  await Promise.resolve();
  flushSync();
  await tick();
}

async function render(
  component: Parameters<typeof mount>[ 0 ],
  props: Record<string, unknown>,
  options: { events?: Record<string, (event: CustomEvent) => void>; } = {},
): Promise<{ container: HTMLDivElement; host: HTMLElement; }> {
  const container = document.createElement('div');
  document.body.append(container);
  const app = mount(component, {
    target: container,
    props,
    ...(options.events
      ? { events: options.events }
      : {}),
  });
  mounted.push({
    destroy: () => unmount(app),
    container,
  });
  await settle();
  const host = container.firstElementChild as HTMLElement;
  return { container, host };
}

function indices(container: HTMLElement): number[] {
  return [
    ...container.querySelectorAll<HTMLElement>('[data-index]'),
  ]
    .map((element) => Number(element.dataset.index));
}

describe('svelte adapter', () => {
  it('renders the virtual window and updates its scrollbar', async () => {
    const { container, host } = await render(VirtualScroll, {
      props: { items, itemSize: 40, virtualScrollbar: true },
      className: 'virtual-scroll--hide-scrollbar',
    });

    expect(host).not.toBeNull();
    expect(container.querySelector('.virtual-scrollbar-track')).not.toBeNull();
    const rendered = indices(container);
    expect(rendered.length).toBeGreaterThan(0);
    expect(rendered.length).toBeLessThan(items.length);

    const before = container.querySelector('.virtual-scrollbar-thumb')?.getAttribute('style');
    host.scrollTop = 4000;
    host.dispatchEvent(new Event('scroll'));
    flushSync();
    await settle();

    expect(indices(container).length).toBeGreaterThan(0);
    expect(container.querySelector('.virtual-scrollbar-thumb')?.getAttribute('style')).not.toBe(before);
  });

  it('updates the rendered window after scrolling', async () => {
    const { container, host } = await render(VirtualScroll, {
      props: { items, itemSize: 40 },
      className: 'virtual-scroll--hide-scrollbar',
    });

    const first = indices(container);
    expect(first.length).toBeGreaterThan(0);
    expect(Math.min(...first)).toBe(0);

    host.scrollTop = 4000;
    host.dispatchEvent(new Event('scroll'));
    flushSync();
    await settle();

    const next = indices(container);
    expect(next.length).toBeGreaterThan(0);
    expect(Math.min(...next)).toBeGreaterThan(0);
  });

  it('moves the active item with ArrowDown and dispatches itemActivate on Enter', async () => {
    let activated: { index: number; item: { id: number; label: string; } | undefined; } | undefined;
    const { host } = await render(
      VirtualScroll,
      {
        props: {
          items,
          itemSize: 40,
          role: 'listbox',
          ariaLabel: 'Items',
          keyboardActivation: 'item',
        },
      },
      {
        events: {
          itemActivate: (event) => {
            activated = (event as CustomEvent<{ index: number; item: { id: number; label: string; } | undefined; }>).detail;
          },
        },
      },
    );

    const wrapper = host.querySelector<HTMLElement>('[role="listbox"]');
    expect(wrapper).not.toBeNull();

    host.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
    flushSync();
    await tick();

    expect(wrapper!.getAttribute('aria-activedescendant')).toBe(`${ host.id }-item-0`);

    host.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    flushSync();
    await tick();

    expect(activated).toEqual({ index: 0, item: items[ 0 ] });
  });

  it('renders the sticky header wrapper with the controller style', async () => {
    const { host } = await render(VirtualScroll, {
      props: { items, itemSize: 40, stickyHeader: true },
      header: 'Header',
    });

    const header = host.firstElementChild as HTMLElement;
    expect(header.textContent).toContain('Header');
    expect(header.getAttribute('style')).toContain('position: sticky');
    expect(header.getAttribute('style')).toContain('z-index: 20');
  });

  it('renders table rows and the virtual scrollbar', async () => {
    const { container } = await render(VirtualScrollTable, {
      props: { items, itemSize: 40, virtualScrollbar: true },
    });

    expect(container.querySelectorAll('.virtual-scroll-item').length).toBeGreaterThan(0);
    expect(container.querySelector('.virtual-scrollbar-track')).not.toBeNull();
  });

  it('renders masonry cards', async () => {
    const { container } = await render(VirtualScrollMasonry, {
      props: {
        items,
        itemHeight: () => 100,
        targetColumnWidth: 240,
      },
    });

    const cards = container.querySelectorAll<HTMLElement>('.virtual-scroll-item');
    expect(cards.length).toBeGreaterThan(0);
    expect(cards[ 0 ]!.getAttribute('style')).toContain('transform');
  });
});
