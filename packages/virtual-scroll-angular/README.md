# @pdanpdan/virtual-scroll-angular

[![npm](https://img.shields.io/npm/v/@pdanpdan/virtual-scroll-angular.svg?label=npm)](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-angular)
[![License](https://img.shields.io/npm/l/@pdanpdan/virtual-scroll-angular.svg?label=license)](https://github.com/pdanpdan/virtual-scroll/blob/main/LICENSE)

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
    <div style="block-size: 400px">
      <virtual-scroll [props]="config">
        <ng-template #item let-item>{{ item?.label }}</ng-template>
      </virtual-scroll>
    </div>
  `,
})
export class DemoComponent {
  readonly items = Array.from({ length: 10_000 }, (_, i) => ({ id: i, label: `Item ${i}` }));
  readonly config = { items: this.items, itemSize: 48 };
}
```

The component renders `div` elements for the scroll container, items wrapper, header, footer and items; the `containerTag`/`wrapperTag`/`itemTag`/`headerTag`/`footerTag` props of the shared type are honoured by the Vue, React, Solid and Svelte components, not by this one. The content template context contains `$implicit`/`item` (the data item), `index`, `slot` (`ItemSlotProps`), `isActive`, and in grid mode `columnRange`, `getColumnWidth` and `columnGap`. The component wires keyboard navigation (`keyboardActivation`, `role`), sticky `header`/`footer` templates, the loading template, snapping, infinite loading and prepend restoration. `[extensions]` appends the core extension factories to that set.

## Signals store

<!-- eslint-skip -->
```ts
import { Component, effect, ElementRef, viewChild } from '@angular/core';
import { injectVirtualScroll } from '@pdanpdan/virtual-scroll-angular';

@Component({
  selector: 'app-demo',
  standalone: true,
  template: `
    <div #host style="block-size: 400px; overflow: auto">
      <div style="position: relative">
        @for (item of scroll.snapshot().renderedItems; track item.index) {
          <div style="position: absolute; inline-size: 100%">{{ item.item.label }}</div>
        }
      </div>
    </div>
  `,
})
export class DemoComponent {
  readonly host = viewChild<ElementRef<HTMLDivElement>>('host');
  readonly config = () => ({ items: this.items, itemSize: 48, container: this.host()?.nativeElement, hostRef: this.host()?.nativeElement });
  readonly scroll = injectVirtualScroll({ props: this.config });

  constructor() {
    effect(() => this.scroll.setProps(this.config()));
  }
}
```

`injectVirtualScroll` creates a signal-backed store, mounts with `afterNextRender` and destroys with the component. The store always runs RTL and coordinate scaling. Use `createVirtualScrollStore` outside an injection context.

## Table and masonry

`VirtualScrollTableComponent` renders native table rows with flow mode, pinned/auto-sized columns, sticky header/footer, keyboard navigation and virtual scrollbars. `VirtualScrollMasonryComponent` renders a responsive measured/canonical column layout.

<!-- eslint-skip -->
```ts
import { VirtualScrollMasonryComponent, VirtualScrollTableComponent } from '@pdanpdan/virtual-scroll-angular';

@Component({
  imports: [VirtualScrollTableComponent, VirtualScrollMasonryComponent],
  template: `
    <virtual-scroll-table [props]="{ items, itemSize: 40, flowTable: true, autoSizeColumns: true, virtualScrollbar: true }">
      <ng-template #header><tr><th>#</th><th>Name</th></tr></ng-template>
      <ng-template #item let-item let-index="index">
        <td>{{ index + 1 }}</td>
        <td>{{ item?.label }}</td>
      </ng-template>
    </virtual-scroll-table>

    <virtual-scroll-masonry [props]="{ items, itemHeight: (item, index) => 80 + (index % 4) * 30, targetColumnWidth: 240 }">
      <ng-template #item let-item let-height="height">
        <div [style.block-size.px]="height">{{ item?.label }}</div>
      </ng-template>
    </virtual-scroll-masonry>
  `,
})
export class DemoComponent {}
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

## Links

- **npm:** [npmjs.com/package/@pdanpdan/virtual-scroll-angular](https://www.npmjs.com/package/@pdanpdan/virtual-scroll-angular)
- **Documentation & live examples:** [pdanpdan.github.io/virtual-scroll](https://pdanpdan.github.io/virtual-scroll/)
- **LLM documentation:** [llms.txt](https://pdanpdan.github.io/virtual-scroll/llms.txt)
- **Repository:** [github.com/pdanpdan/virtual-scroll](https://github.com/pdanpdan/virtual-scroll)

## License

MIT
