import { mount, unmount } from 'svelte';
import { describe, expect, it } from 'vitest';

import VirtualScrollbar from '../src/VirtualScrollbar.svelte';

describe('svelte scrollbar', () => {
  it('renders a standalone scrollbar', () => {
    const container = document.createElement('div');
    document.body.append(container);
    const app = mount(VirtualScrollbar, {
      target: container,
      props: {
        axis: 'vertical',
        totalSize: 1000,
        position: 100,
        viewportSize: 300,
      },
    });

    expect(container.querySelector('.virtual-scrollbar-track')).not.toBeNull();
    expect(container.querySelector('.virtual-scrollbar-thumb')).not.toBeNull();
    unmount(app);
    container.remove();
  });
});
