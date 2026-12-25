import { afterEach, describe, expect, it, vi } from 'vitest';

import { DefaultReactivity, withReactivity } from '../src/reactivity';
import { ensureVirtualScrollbarStyles, VIRTUAL_SCROLL_SCROLLBAR_CSS } from '../src/scrollbar-styles';
import { VirtualScrollbarViewModel, VirtualScrollListScrollbars } from '../src/scrollbar-view';

function withAmbient<T>(fn: () => T): T {
  return withReactivity(new DefaultReactivity(), fn);
}

function listParams(overrides: Partial<ConstructorParameters<typeof VirtualScrollListScrollbars>[ 0 ]> = {}) {
  return {
    direction: 'vertical' as const,
    virtualScrollbar: true,
    isWindowContainer: false,
    renderedWidth: 1000,
    renderedHeight: 1000,
    scaleX: 1,
    scaleY: 1,
    componentOffset: { x: 10, y: 10 },
    isRtl: false,
    containerId: 'scroll-test',
    scrollDetails: {
      displayScrollOffset: { x: 20, y: 20 },
      displayViewportSize: { width: 100, height: 100 },
    },
    scrollToOffset: vi.fn(),
    ...overrides,
  };
}

function dragTargets() {
  const track = document.createElement('div');
  Object.defineProperty(track, 'getBoundingClientRect', {
    configurable: true,
    value: () => ({
      top: 0,
      left: 0,
      right: 100,
      bottom: 100,
      width: 100,
      height: 100,
      x: 0,
      y: 0,
      toJSON: () => {},
    }),
  });
  const thumb = document.createElement('div');
  thumb.setPointerCapture = vi.fn();
  thumb.releasePointerCapture = vi.fn();
  track.append(thumb);
  return { track, thumb };
}

afterEach(() => {
  document.head.innerHTML = '';
});

describe('virtualScrollbarViewModel', () => {
  it('builds track and thumb props and updates geometry', () => withAmbient(() => {
    const scrollToOffset = vi.fn();
    const model = new VirtualScrollbarViewModel({
      axis: 'vertical',
      totalSize: 1000,
      position: 100,
      viewportSize: 200,
      scrollToOffset,
    });

    const first = model.view;
    expect(first.trackClass).toContain('virtual-scrollbar-track--vertical');
    expect(first.thumbClass).toContain('virtual-scrollbar-thumb--vertical');
    expect(first.trackAttrs[ 'aria-valuenow' ]).toBe(100);
    expect(first.trackAttrs[ 'aria-valuemax' ]).toBe(800);

    model.update({
      axis: 'horizontal',
      totalSize: 1000,
      position: 200,
      viewportSize: 200,
      scrollToOffset,
    });
    const horizontal = model.view;
    expect(horizontal.trackClass).toContain('virtual-scrollbar-track--horizontal');
    expect(horizontal.trackAttrs[ 'aria-orientation' ]).toBe('horizontal');
  }));

  it('initializes under an explicit reactivity instance', () => {
    const model = new VirtualScrollbarViewModel({
      axis: 'vertical',
      totalSize: 1000,
      position: 0,
      viewportSize: 100,
      scrollToOffset: vi.fn(),
    }, new DefaultReactivity());
    expect(model.view.trackAttrs[ 'aria-valuenow' ]).toBe(0);
  });

  it('scrolls from the track and drags the thumb', () => withAmbient(() => {
    const scrollToOffset = vi.fn();
    const model = new VirtualScrollbarViewModel({
      axis: 'vertical',
      totalSize: 1000,
      position: 100,
      viewportSize: 100,
      scrollToOffset,
    });
    const view = model.view;
    const { track, thumb } = dragTargets();

    view.onTrackMouseDown({
      currentTarget: track,
      target: track,
      clientY: 50,
    } as unknown as MouseEvent);
    expect(scrollToOffset).toHaveBeenCalled();

    scrollToOffset.mockClear();
    view.onThumbPointerDown({
      currentTarget: thumb,
      pointerId: 1,
      clientY: 20,
      preventDefault: vi.fn(),
      stopPropagation: vi.fn(),
    } as unknown as PointerEvent);
    view.onThumbPointerMove({
      currentTarget: thumb,
      clientY: 40,
    } as unknown as PointerEvent);
    expect(scrollToOffset).toHaveBeenCalled();
    view.onThumbPointerUp({
      currentTarget: thumb,
      pointerId: 1,
    } as unknown as PointerEvent);
    view.onThumbPointerCancel({
      currentTarget: thumb,
      pointerId: 1,
    } as unknown as PointerEvent);
  }));
});

describe('virtualScrollListScrollbars', () => {
  it('shows only the axes with overflow and maps offsets', () => withAmbient(() => {
    const params = listParams();
    const scrollbars = new VirtualScrollListScrollbars(params);

    expect(scrollbars.show).toBe(true);
    expect(scrollbars.vertical).not.toBeNull();
    expect(scrollbars.horizontal).toBeNull();

    scrollbars.scrollToOffset('vertical', 50);
    expect(params.scrollToOffset).toHaveBeenCalledWith(null, 40);

    (params.scrollToOffset as ReturnType<typeof vi.fn>).mockClear();
    scrollbars.scrollToOffset('vertical', 999);
    expect(params.scrollToOffset).toHaveBeenCalledWith(null, Number.POSITIVE_INFINITY);

    const horizontalParams = listParams({ direction: 'horizontal' });
    const horizontal = new VirtualScrollListScrollbars(horizontalParams);
    expect(horizontal.vertical).toBeNull();
    expect(horizontal.horizontal).not.toBeNull();
    horizontal.scrollToOffset('horizontal', 50);
    expect(horizontalParams.scrollToOffset).toHaveBeenCalledWith(40, null);
    horizontal.scrollToOffset('horizontal', 999);
    expect(horizontalParams.scrollToOffset).toHaveBeenCalledWith(Number.POSITIVE_INFINITY, null);

    const both = new VirtualScrollListScrollbars(listParams({ direction: 'both' }));
    expect(both.vertical).not.toBeNull();
    expect(both.horizontal).not.toBeNull();

    both.update(listParams({ direction: 'vertical', renderedHeight: 900 }));
    const verticalView = both.vertical!;
    const { track } = dragTargets();
    verticalView.onTrackMouseDown({
      currentTarget: track,
      target: track,
      clientY: 40,
    } as unknown as MouseEvent);
    expect(params.scrollToOffset).toHaveBeenCalled();
  }));

  it('hides overlay scrollbars for windows and fitting content', () => withAmbient(() => {
    expect(new VirtualScrollListScrollbars(listParams({ isWindowContainer: true })).show).toBe(false);
    expect(new VirtualScrollListScrollbars(listParams({ virtualScrollbar: false })).show).toBe(false);
    expect(new VirtualScrollListScrollbars(listParams({
      virtualScrollbar: false,
      scaleX: 2,
    })).show).toBe(true);
    expect(new VirtualScrollListScrollbars(listParams({
      renderedHeight: 100,
    })).vertical).toBeNull();
  }));
});

describe('ensureVirtualScrollbarStyles', () => {
  it('injects the CSS once and tolerates a missing document', () => {
    ensureVirtualScrollbarStyles();
    ensureVirtualScrollbarStyles();
    const styles = document.head.querySelectorAll('style[data-virtual-scrollbar]');
    expect(styles).toHaveLength(1);
    expect(styles[ 0 ]?.textContent).toBe(VIRTUAL_SCROLL_SCROLLBAR_CSS);
    ensureVirtualScrollbarStyles(undefined);
  });

  it('returns without a document', async () => {
    vi.resetModules();
    const { ensureVirtualScrollbarStyles: freshEnsure } = await import('../src/scrollbar-styles');
    vi.stubGlobal('document', undefined);
    try {
      freshEnsure();
    } finally {
      vi.unstubAllGlobals();
    }
    expect(document.head.querySelector('style[data-virtual-scrollbar]')).toBeNull();
  });

  it('accepts an existing style tag', async () => {
    // Fresh module instance to exercise the existing-style-tag branch.
    vi.resetModules();
    const { ensureVirtualScrollbarStyles: freshEnsure } = await import('../src/scrollbar-styles');
    const existing = document.createElement('style');
    existing.dataset.virtualScrollbar = '';
    document.head.append(existing);
    freshEnsure();
    expect(document.head.querySelectorAll('style[data-virtual-scrollbar]')).toHaveLength(1);
  });
});
