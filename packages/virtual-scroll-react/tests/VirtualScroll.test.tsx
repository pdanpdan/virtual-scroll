import type { Root } from 'react-dom/client';

import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { VirtualScroll } from '../src/VirtualScroll';
import { VirtualScrollbar } from '../src/VirtualScrollbar';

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
