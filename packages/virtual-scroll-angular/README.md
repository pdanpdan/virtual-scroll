# @pdanpdan/virtual-scroll-angular

[![npm](https://img.shields.io/npm/v/@pdanpdan/virtual-scroll-angular.svg?label=npm)](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-angular)
[![npm downloads](https://img.shields.io/npm/dm/@pdanpdan/virtual-scroll-angular.svg?label=downloads)](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-angular)
[![License](https://img.shields.io/npm/l/@pdanpdan/virtual-scroll-angular.svg?label=license)](https://github.com/pdanpdan/virtual-scroll/blob/main/LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-ready-3178c6.svg)](https://www.typescriptlang.org/)

Standalone virtual scroller for Angular, built on `@pdanpdan/virtual-scroll-core`. The component owns the scroll geometry; an `#item` `ng-template` renders one row.

## Install

```bash
pnpm add @pdanpdan/virtual-scroll-angular
```

`@angular/core` and `@angular/common` 19 or newer are peer dependencies.

## Component

<!-- eslint-skip -->
```ts
import { Component } from '@angular/core';
import { VirtualScrollComponent } from '@pdanpdan/virtual-scroll-angular';

@Component({
  selector: 'app-demo',
  standalone: true,
  imports: [VirtualScrollComponent],
  template: `
    <virtual-scroll [props]="config" className="list">
      <ng-template #item let-item>{{ item?.label }}</ng-template>
    </virtual-scroll>
  `,
  styles: ['.list { block-size: 400px; }'],
})
export class DemoComponent {
  readonly items = Array.from({ length: 10_000 }, (_, i) => ({ id: i, label: `Item ${i}` }));
  readonly config = { items: this.items, itemSize: 48 };
}
```

No CSS import is needed: layout uses inline styles, and `VirtualScrollComponent`, `VirtualScrollTableComponent`, `VirtualScrollMasonryComponent` and `VirtualScrollbarComponent` inject their scrollbar/table rules at runtime as `<style>` tags. Size the component host itself (the example sets `block-size` on `<virtual-scroll>`).

The component renders `div` elements only, so the `containerTag`/`wrapperTag`/`itemTag`/`headerTag`/`footerTag` props of the shared type are not supported here; use the `className` and `wrapperClassName` inputs for the scroll container and items wrapper instead. The `#item` template context provides `$implicit`/`item` (the data item), `index`, `slot` (`ItemSlotProps`), `isActive`, `columnRange`, `getColumnWidth` and `columnGap`. The component wires keyboard navigation (`keyboardActivation`, `role`), sticky `header`/`footer` templates, the loading template, snapping, infinite loading and prepend restoration. `[extensions]` appends the core extension factories to that set.

## Signals store

<!-- eslint-skip -->
```ts
import { Component, effect, ElementRef, viewChild } from '@angular/core';
import { injectVirtualScroll } from '@pdanpdan/virtual-scroll-angular';

type Item = { id: number; label: string };

@Component({
  selector: 'app-demo',
  standalone: true,
  template: `
    <div #host style="block-size: 400px; overflow: auto">
      <div style="position: relative" [style.block-size.px]="scroll.snapshot().renderedVirtualHeight">
        @for (item of scroll.snapshot().renderedItems; track item.index) {
          <div
            style="position: absolute; inset-block-start: 0; inset-inline-start: 0; inline-size: 100%"
            [style.transform]="'translateY(' + item.offset.y + 'px)'"
          >{{ item.item?.label }}</div>
        }
      </div>
    </div>
  `,
})
export class DemoComponent {
  readonly items: Item[] = Array.from({ length: 10_000 }, (_, i) => ({ id: i, label: `Item ${i}` }));
  readonly host = viewChild<ElementRef<HTMLDivElement>>('host');
  readonly config = () => ({ items: this.items, itemSize: 48, container: this.host()?.nativeElement, hostRef: this.host()?.nativeElement });
  readonly scroll = injectVirtualScroll({ props: this.config });

  constructor() {
    effect(() => this.scroll.setProps(this.config()));
  }
}
```

`injectVirtualScroll` creates a signal-backed store, mounts automatically and destroys with the component via `DestroyRef`; it must run in an injection context. `createVirtualScrollStore` works anywhere and requires calling `destroy()` manually. Both always run RTL and coordinate scaling.

## Table and masonry

`VirtualScrollTableComponent` renders native table rows with flow mode, pinned/auto-sized columns, sticky header/footer, keyboard navigation and virtual scrollbars. `VirtualScrollMasonryComponent` renders a responsive masonry grid.

<!-- eslint-skip -->
```ts
import { Component } from '@angular/core';
import { VirtualScrollMasonryComponent, VirtualScrollTableComponent } from '@pdanpdan/virtual-scroll-angular';

type Item = { id: number; label: string };

@Component({
  selector: 'app-tables',
  standalone: true,
  imports: [VirtualScrollTableComponent, VirtualScrollMasonryComponent],
  template: `
    <div class="list">
      <virtual-scroll-table [props]="{ items, itemSize: 40, flowTable: true, autoSizeColumns: true, virtualScrollbar: true }">
        <ng-template #header><tr><th>#</th><th>Name</th></tr></ng-template>
        <ng-template #item let-item let-index="index">
          <td>{{ index + 1 }}</td>
          <td>{{ item?.label }}</td>
        </ng-template>
      </virtual-scroll-table>
    </div>

    <div class="list">
      <virtual-scroll-masonry [props]="{ items, itemHeight: itemHeight, targetColumnWidth: 240 }">
        <ng-template #item let-item let-height="height">
          <div [style.block-size.px]="height">{{ item?.label }}</div>
        </ng-template>
      </virtual-scroll-masonry>
    </div>
  `,
  styles: ['.list { block-size: 400px; }'],
})
export class TablesDemoComponent {
  readonly items: Item[] = Array.from({ length: 500 }, (_, i) => ({ id: i, label: `Item ${i}` }));
  readonly itemHeight = (_item: Item | undefined, index: number) => 80 + (index % 4) * 30;
}
```

## Scrollbar

`VirtualScrollbarComponent` renders one axis and owns the thumb drag. Bind the current geometry; `scrollToOffset` receives display pixels.

<!-- eslint-skip -->
```html
<virtual-scrollbar
  axis="vertical"
  [totalSize]="contentHeight"
  [position]="scrollTop"
  [viewportSize]="viewportHeight"
  [scrollToOffset]="setScrollTop"
/>
```

## Extensions

The package re-exports the core factories: `useRtlExtension`, `useSnappingExtension`, `useStickyExtension`, `useInfiniteLoadingExtension`, `usePrependRestorationExtension`, `useSnapshotsExtension`, `useCoordinateScalingExtension`. List and table components already include RTL, coordinate scaling, snapping, sticky, infinite-loading and prepend-restoration; `injectVirtualScroll`/`createVirtualScrollStore` always run RTL and coordinate scaling. Pass the `VirtualScrollComponent` `[extensions]` input or the store `extensions` option for snapshots or other extras.

## Shared behavior

Angular components and stores take the same prop names and semantics as the Vue adapter. See [components & props](https://pdanpdan.github.io/virtual-scroll/docs/components/) for the full prop tables, [headless & extensions](https://pdanpdan.github.io/virtual-scroll/docs/headless/) for the signals store and extensions, and [API reference](https://pdanpdan.github.io/virtual-scroll/docs/api/) for types and methods; the compact framework reference is in [llms-angular.txt](https://pdanpdan.github.io/virtual-scroll/llms-angular.txt).

## Links

- **npm:** [npmjs.com/package/@pdanpdan/virtual-scroll-angular](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-angular)
- **Documentation & live examples:** [pdanpdan.github.io/virtual-scroll](https://pdanpdan.github.io/virtual-scroll/)
- **Comparison:** [pdanpdan.github.io/virtual-scroll/compare](https://pdanpdan.github.io/virtual-scroll/compare/)
- **LLM documentation:** [llms.txt](https://pdanpdan.github.io/virtual-scroll/llms.txt) · [Angular adapter context](https://pdanpdan.github.io/virtual-scroll/llms-angular.txt)
- **Repository:** [github.com/pdanpdan/virtual-scroll](https://github.com/pdanpdan/virtual-scroll)

## License

MIT
