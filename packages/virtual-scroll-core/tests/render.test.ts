import type { RenderedItem, VirtualScrollProps } from '../src/types';

import { describe, expect, it } from 'vitest';

import { createRenderModel } from '../src/render';

function item(overrides: Partial<RenderedItem> = {}): RenderedItem {
  return {
    item: { id: 1 },
    index: 0,
    offset: { x: 0, y: 20 },
    size: { width: 100, height: 40 },
    originalX: 0,
    originalY: 100,
    isSticky: false,
    isStickyActive: false,
    isStickyActiveX: false,
    isStickyActiveY: false,
    stickyOffset: { x: 0, y: 0 },
    ...overrides,
  };
}

const props: VirtualScrollProps = {
  items: [
    { id: 1 },
  ],
  itemSize: 40,
  direction: 'vertical',
  gap: 4,
  columnGap: 2,
};

describe('createRenderModel', () => {
  it('defaults a missing direction to vertical', () => {
    const model = createRenderModel({
      props: { items: [] },
      renderedItems: [],
      renderedVirtualWidth: 100,
      renderedVirtualHeight: 100,
      isHydrated: true,
      isRtl: false,
    });
    expect(model.wrapperStyle.inlineSize).toBe('100%');
  });

  it('builds vertical container, wrapper and item bags', () => {
    const model = createRenderModel({
      props,
      renderedItems: [
        item(),
      ],
      renderedVirtualWidth: 100,
      renderedVirtualHeight: 200,
      isHydrated: true,
      isRtl: false,
    }, 'test');
    expect(model.containerStyle.overflow).toBe('auto');
    expect(model.containerStyle.whiteSpace).toBeUndefined();
    expect(model.wrapperStyle.inlineSize).toBe('100%');
    expect(model.wrapperStyle.blockSize).toBe('200px');
    expect(model.getItemAttrs(item())).toMatchObject({
      'data-index': 0,
      id: 'test-item-0',
      role: 'listitem',
      'aria-posinset': 1,
      'aria-setsize': 1,
    });
    expect(model.getItemStyle(item()).transform).toBe('translate(0px, 20px)');
  });

  it('handles horizontal, grid, rtl and sticky items', () => {
    const horizontal = createRenderModel({
      props: { ...props, direction: 'horizontal' },
      renderedItems: [],
      renderedVirtualWidth: 500,
      renderedVirtualHeight: 100,
      isHydrated: true,
      isRtl: true,
    });
    expect(horizontal.containerStyle.whiteSpace).toBe('nowrap');
    expect(horizontal.wrapperStyle.inlineSize).toBe('500px');
    expect(horizontal.wrapperStyle.blockSize).toBe('100%');

    const grid = createRenderModel({
      props: {
        ...props,
        direction: 'both',
        itemSize: null,
        columnCount: 2,
        columnWidth: 100,
        itemRole: 'row',
      },
      renderedItems: [],
      renderedVirtualWidth: 300,
      renderedVirtualHeight: 300,
      isHydrated: true,
      isRtl: false,
      containerTag: 'table',
    });
    expect(grid.getItemStyle(item({
      isStickyActive: true,
      isStickyActiveY: true,
      stickyOffset: { x: 1, y: 2 },
    })).transform).toBe('translate(0px, 2px)');
    expect(grid.getItemStyle(item({
      isStickyActiveX: true,
      isStickyActiveY: true,
      stickyOffset: { x: 3, y: 4 },
    }))).toMatchObject({
      insetBlockStart: '0px',
      insetInlineStart: '0px',
    });
    expect(grid.getItemAttrs(item({ index: 1 })).role).toBe('row');
    expect(grid.getItemStyle(item()).minBlockSize).toBe('1px');
    expect(grid.getItemStyle(item()).minInlineSize).toBe('1px');
  });

  it('marks items before hydration without transforms', () => {
    const model = createRenderModel({
      props,
      renderedItems: [],
      renderedVirtualWidth: 100,
      renderedVirtualHeight: 100,
      isHydrated: false,
      isRtl: false,
    });
    expect(model.getItemStyle(item()).transform).toBeUndefined();
    expect(model.getItemStyle(item()).inlineSize).toBe('100%');
  });

  it('uses the table minimum inline size for vertical tables', () => {
    const model = createRenderModel({
      props: { ...props, direction: 'vertical' },
      renderedItems: [],
      renderedVirtualWidth: 100,
      renderedVirtualHeight: 100,
      isHydrated: true,
      isRtl: false,
      containerTag: 'table',
    });
    expect(model.getItemStyle(item()).minInlineSize).toBe('100%');
  });
});
