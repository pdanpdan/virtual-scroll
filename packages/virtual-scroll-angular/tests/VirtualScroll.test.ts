import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { VirtualScrollComponent } from '../src/VirtualScroll';
import { VirtualScrollbarComponent } from '../src/VirtualScrollbar';

const items = Array.from({ length: 500 }, (_, index) => ({ id: index, label: `Item ${ index }` }));

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  });
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, value: 500 });
  Object.defineProperty(HTMLElement.prototype, 'clientHeight', { configurable: true, value: 360 });
  TestBed.configureTestingModule({
    imports: [ VirtualScrollComponent, VirtualScrollbarComponent ],
  });
});

afterEach(() => {
  TestBed.resetTestingModule();
  vi.unstubAllGlobals();
});

describe('angular adapter', () => {
  it('renders the virtual window and updates its scrollbar', async () => {
    const fixture = TestBed.createComponent(VirtualScrollComponent);
    fixture.componentInstance.props = {
      items,
      itemSize: 40,
      virtualScrollbar: true,
      ariaLabel: 'test',
    };
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const host = root.classList.contains('virtual-scroll--hide-scrollbar')
      ? root
      : root.querySelector<HTMLElement>('.virtual-scroll--hide-scrollbar');
    expect(host).not.toBeNull();
    expect(root.querySelector('.virtual-scrollbar-track')).not.toBeNull();
    expect(root.querySelectorAll('[data-index]').length).toBeGreaterThan(0);

    const before = root.querySelector('.virtual-scrollbar-thumb')?.getAttribute('style');
    host!.scrollTop = 4000;
    host!.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(root.querySelectorAll('[data-index]').length).toBeGreaterThan(0);
    expect(root.querySelector('.virtual-scrollbar-thumb')?.getAttribute('style')).not.toBe(before);
  });

  it('renders a standalone scrollbar', () => {
    const fixture = TestBed.createComponent(VirtualScrollbarComponent);
    fixture.componentInstance.totalSize = 1000;
    fixture.componentInstance.position = 100;
    fixture.componentInstance.viewportSize = 300;
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.virtual-scrollbar-track')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.virtual-scrollbar-thumb')).not.toBeNull();
  });
});
