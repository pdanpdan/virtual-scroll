import type { VirtualScrollComponentProps, VirtualScrollExtension } from '@pdanpdan/virtual-scroll-core';

import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { VirtualScrollComponent } from '../src/VirtualScroll';
import { VirtualScrollbarComponent } from '../src/VirtualScrollbar';
import { VirtualScrollMasonryComponent } from '../src/VirtualScrollMasonry';
import { VirtualScrollTableComponent } from '../src/VirtualScrollTable';

const items = Array.from({ length: 500 }, (_, index) => ({ id: index, label: `Item ${ index }` }));

@Component({
  standalone: true,
  imports: [ VirtualScrollComponent ],
  template: `
    <virtual-scroll [props]="props">
      <ng-template #header><div class="test-header">Header</div></ng-template>
      <ng-template #footer><div class="test-footer">Footer</div></ng-template>
      <ng-template #item let-item>{{ item?.label }}</ng-template>
    </virtual-scroll>
  `,
})
class ListHostComponent {
  props: VirtualScrollComponentProps<{ id: number; label: string; }> = {
    items,
    itemSize: 40,
  };
}

@Component({
  standalone: true,
  imports: [ VirtualScrollComponent ],
  template: `
    <virtual-scroll [props]="props" [extensions]="extensions">
      <ng-template #item let-item>{{ item?.label }}</ng-template>
    </virtual-scroll>
  `,
})
class ExtensionsHostComponent {
  props: VirtualScrollComponentProps<{ id: number; label: string; }> = {
    items,
    itemSize: 40,
  };

  extensions: VirtualScrollExtension<{ id: number; label: string; }>[] = [];
}

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  });
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, value: 500 });
  Object.defineProperty(HTMLElement.prototype, 'clientHeight', { configurable: true, value: 360 });
  TestBed.configureTestingModule({
    imports: [
      VirtualScrollComponent,
      VirtualScrollTableComponent,
      VirtualScrollMasonryComponent,
      VirtualScrollbarComponent,
      ListHostComponent,
      ExtensionsHostComponent,
    ],
  });
});

afterEach(() => {
  TestBed.resetTestingModule();
  vi.unstubAllGlobals();
});

function listHost(fixture: { nativeElement: HTMLElement; }): HTMLElement {
  const root = fixture.nativeElement as HTMLElement;
  return (root.classList.contains('virtual-scroll--hide-scrollbar')
    ? root
    : root.querySelector<HTMLElement>('.virtual-scroll--hide-scrollbar'))
  ?? root.querySelector<HTMLElement>('[tabindex="0"]')!;
}

function renderedIndexes(root: HTMLElement): number[] {
  return Array.from(root.querySelectorAll<HTMLElement>('[data-index]'))
    .map((element) => Number(element.dataset.index));
}

describe('angular adapter', () => {
  it('renders the initial virtual window', async () => {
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
    const host = root.querySelector<HTMLElement>('.virtual-scroll--hide-scrollbar');
    expect(host).not.toBeNull();
    expect(host!.getAttribute('aria-label')).toBe('test');
    expect(host!.getAttribute('role')).toBe('region');
    expect(root.querySelector('.virtual-scrollbar-track')).not.toBeNull();
    expect(renderedIndexes(root)).toContain(0);
    expect(renderedIndexes(root).length).toBeGreaterThan(0);
  });

  it('updates the virtual window on scroll', async () => {
    const fixture = TestBed.createComponent(VirtualScrollComponent);
    fixture.componentInstance.props = {
      items,
      itemSize: 40,
      virtualScrollbar: true,
    };
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const host = listHost(fixture);
    const before = renderedIndexes(root);
    const beforeThumb = root.querySelector('.virtual-scrollbar-thumb')?.getAttribute('style');

    host.scrollTop = 4000;
    host.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const after = renderedIndexes(root);
    expect(after.length).toBeGreaterThan(0);
    expect(after).not.toEqual(before);
    expect(Math.min(...after)).toBeGreaterThan(0);
    expect(root.querySelector('.virtual-scrollbar-thumb')?.getAttribute('style')).not.toBe(beforeThumb);
  });

  it('navigates with the keyboard and emits itemActivate', async () => {
    const fixture = TestBed.createComponent(VirtualScrollComponent);
    const activated: Array<{ index: number; item: { id: number; label: string; } | undefined; }> = [];
    fixture.componentInstance.itemActivate.subscribe((event) => activated.push(event));
    fixture.componentInstance.props = {
      items,
      itemSize: 40,
      role: 'listbox',
      ariaLabel: 'tasks',
    };
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const host = listHost(fixture);
    host.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const wrapper = root.querySelector<HTMLElement>('.virtual-scroll-wrapper');
    expect(wrapper?.getAttribute('role')).toBe('listbox');
    expect(root.querySelector<HTMLElement>('[data-index="0"]')?.getAttribute('role')).toBe('option');
    expect(wrapper?.getAttribute('aria-activedescendant')).toBe(`${ fixture.componentInstance.containerId }-item-0`);

    host.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    fixture.detectChanges();

    expect(activated).toEqual([
      { index: 0, item: items[ 0 ] },
    ]);
  });

  it('applies sticky header and footer styles and measures their wrappers', async () => {
    const fixture = TestBed.createComponent(ListHostComponent);
    fixture.componentInstance.props = {
      items,
      itemSize: 40,
      stickyHeader: true,
      stickyFooter: true,
    };
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const wrapper = root.querySelector<HTMLElement>('.virtual-scroll-wrapper')!;
    const header = wrapper.previousElementSibling as HTMLElement;
    const footer = wrapper.nextElementSibling as HTMLElement;

    expect(header.textContent).toContain('Header');
    expect(header.getAttribute('style')).toContain('position:sticky');
    expect(header.getAttribute('style')).toContain('inset-block-start:0');
    expect(footer.textContent).toContain('Footer');
    expect(footer.getAttribute('style')).toContain('position:sticky');
    expect(footer.getAttribute('style')).toContain('inset-block-end:0');
  });

  it('passes bound extensions to the controller on init', async () => {
    const fixture = TestBed.createComponent(ExtensionsHostComponent);
    const onInit = vi.fn();
    fixture.componentInstance.extensions = [
      { name: 'test-ext', onInit } as VirtualScrollExtension<{ id: number; label: string; }>,
    ];
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(onInit).toHaveBeenCalledTimes(1);
    const root = fixture.nativeElement as HTMLElement;
    expect(renderedIndexes(root).length).toBeGreaterThan(0);
  });

  it('renders table rows and the virtual scrollbar', async () => {
    const fixture = TestBed.createComponent(VirtualScrollTableComponent);
    fixture.componentRef.setInput('props', {
      items,
      itemSize: 40,
      virtualScrollbar: true,
    });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelectorAll('tr[data-index]').length).toBeGreaterThan(0);
    expect(root.querySelector('.virtual-scrollbar-track')).not.toBeNull();
  });

  it('renders masonry cards', async () => {
    const fixture = TestBed.createComponent(VirtualScrollMasonryComponent);
    fixture.componentRef.setInput('props', {
      items,
      itemHeight: (_item, index) => 80 + (index % 4) * 30,
      targetColumnWidth: 240,
      virtualScrollbar: true,
    });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelectorAll('.virtual-scroll-item').length).toBeGreaterThan(0);
    expect(root.querySelector('.virtual-scrollbar-track')).not.toBeNull();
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
