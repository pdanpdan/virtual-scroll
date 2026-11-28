import { render } from '@solidjs/web';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { VirtualScroll } from '../src/VirtualScroll';
import { VirtualScrollbar } from '../src/VirtualScrollbar';

const items = Array.from({ length: 500 }, (_, index) => ({ id: index, label: `Item ${ index }` }));

let container: HTMLDivElement;
let dispose: (() => void) | undefined;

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

    await new Promise((resolve) => setTimeout(resolve, 20));
    const host = container.querySelector<HTMLElement>('.virtual-scroll--hide-scrollbar');
    expect(host).not.toBeNull();
    expect(container.querySelector('.virtual-scrollbar-track')).not.toBeNull();
    expect(container.querySelectorAll('[data-index]').length).toBeGreaterThan(0);

    const before = container.querySelector('.virtual-scrollbar-thumb')?.getAttribute('style');
    host!.scrollTop = 4000;
    host!.dispatchEvent(new Event('scroll'));
    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(container.querySelectorAll('[data-index]').length).toBeGreaterThan(0);
    expect(container.querySelector('.virtual-scrollbar-thumb')?.getAttribute('style')).not.toBe(before);
  });

  it('renders a standalone scrollbar', () => {
    dispose = render(() => (
      <VirtualScrollbar axis="vertical" totalSize={1000} position={100} viewportSize={300} />
    ), container);
    expect(container.querySelector('.virtual-scrollbar-track')).not.toBeNull();
    expect(container.querySelector('.virtual-scrollbar-thumb')).not.toBeNull();
  });
});
