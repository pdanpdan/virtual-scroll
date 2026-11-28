import { flushSync, mount, tick, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import VirtualScroll from '../src/VirtualScroll.svelte';

const items = Array.from({ length: 500 }, (_, index) => ({ id: index, label: `Item ${ index }` }));

let container: HTMLDivElement;
let app: ReturnType<typeof mount>;

beforeEach(() => {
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
  container = document.createElement('div');
  document.body.append(container);
  app = mount(VirtualScroll, {
    target: container,
    props: {
      props: { items, itemSize: 40, virtualScrollbar: true },
      className: 'virtual-scroll--hide-scrollbar',
    },
  });
});

afterEach(() => {
  unmount(app);
  container.remove();
  document.head.innerHTML = '';
  vi.unstubAllGlobals();
});

describe('svelte adapter', () => {
  it('renders the virtual window and updates its scrollbar', async () => {
    await tick();
    await new Promise((resolve) => setTimeout(resolve, 20));
    const host = container.querySelector<HTMLElement>('.virtual-scroll--hide-scrollbar');
    expect(host).not.toBeNull();
    expect(container.querySelector('.virtual-scrollbar-track')).not.toBeNull();
    expect(container.querySelectorAll('[data-index]').length).toBeGreaterThan(0);

    const before = container.querySelector('.virtual-scrollbar-thumb')?.getAttribute('style');
    host!.scrollTop = 4000;
    host!.dispatchEvent(new Event('scroll'));
    flushSync();
    await tick();
    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(container.querySelectorAll('[data-index]').length).toBeGreaterThan(0);
    expect(container.querySelector('.virtual-scrollbar-thumb')?.getAttribute('style')).not.toBe(before);
  });
});
