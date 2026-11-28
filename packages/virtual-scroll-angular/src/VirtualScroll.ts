import type { AfterViewInit, ElementRef, OnChanges, OnDestroy } from '@angular/core';
import type {
  ItemSlotProps,
  RenderedItem,
  VirtualScrollComponentProps,
  VirtualScrollExtension,
  VirtualScrollProps,
} from '@pdanpdan/virtual-scroll-core';

import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ContentChild,
  inject,
  Injector,
  Input,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { createRenderModel } from '@pdanpdan/virtual-scroll-core';
import { ensureVirtualScrollbarStyles, VirtualScrollListScrollbars } from '@pdanpdan/virtual-scroll-core/internal';

import { createVirtualScrollStore } from './store';

let nextId = 0;

/**
 * Angular render-prop virtual scroller.
 *
 * ```html
 * <virtual-scroll [props]="{ items, itemSize: 40 }">
 *   <ng-template #item let-item let-slot="slot">{{ item.label }}</ng-template>
 * </virtual-scroll>
 * ```
 */
@Component({
  selector: 'virtual-scroll',
  standalone: true,
  imports: [ NgTemplateOutlet ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      #host
      [attr.id]="containerId"
      [class]="rootClass()"
      [attr.style]="styleString(renderModel().containerStyle)"
      tabindex="0"
    >
      @if (scrollbarView.show) {
        <div
          aria-hidden="true"
          style="position: sticky; inset-block-start: 0; inset-inline-start: 0; inline-size: 100%; block-size: 0; z-index: 30; pointer-events: none; overflow: visible"
        >
          <div
            [attr.style]="'position: absolute; inset-block-start: 0; inset-inline-start: 0; inline-size: ' + snapshot().scrollDetails.displayViewportSize.width + 'px; block-size: ' + snapshot().scrollDetails.displayViewportSize.height + 'px; transform: translate(' + -snapshot().componentOffset.x + 'px, ' + -snapshot().componentOffset.y + 'px); pointer-events: none'"
          >
            @if (scrollbarView.vertical; as bar) {
              <div
                [class]="bar.trackClass"
                [attr.style]="styleString(bar.trackStyle)"
                [attr.role]="bar.trackAttrs['role']"
                [attr.aria-label]="bar.trackAttrs['aria-label']"
                [attr.aria-orientation]="bar.trackAttrs['aria-orientation']"
                [attr.aria-valuenow]="bar.trackAttrs['aria-valuenow']"
                [attr.aria-valuemin]="bar.trackAttrs['aria-valuemin']"
                [attr.aria-valuemax]="bar.trackAttrs['aria-valuemax']"
                [attr.aria-controls]="bar.trackAttrs['aria-controls']"
                [attr.tabindex]="bar.trackAttrs['tabindex']"
                (mousedown)="bar.onTrackMouseDown($event)"
              >
                <div
                  [class]="bar.thumbClass"
                  [attr.style]="styleString(bar.thumbStyle)"
                  (pointerdown)="bar.onThumbPointerDown($event)"
                  (pointermove)="bar.onThumbPointerMove($event)"
                  (pointerup)="bar.onThumbPointerUp($event)"
                  (pointercancel)="bar.onThumbPointerCancel($event)"
                ></div>
              </div>
            }
            @if (scrollbarView.horizontal; as bar) {
              <div
                [class]="bar.trackClass"
                [attr.style]="styleString(bar.trackStyle)"
                [attr.role]="bar.trackAttrs['role']"
                [attr.aria-label]="bar.trackAttrs['aria-label']"
                [attr.aria-orientation]="bar.trackAttrs['aria-orientation']"
                [attr.aria-valuenow]="bar.trackAttrs['aria-valuenow']"
                [attr.aria-valuemin]="bar.trackAttrs['aria-valuemin']"
                [attr.aria-valuemax]="bar.trackAttrs['aria-valuemax']"
                [attr.aria-controls]="bar.trackAttrs['aria-controls']"
                [attr.tabindex]="bar.trackAttrs['tabindex']"
                (mousedown)="bar.onTrackMouseDown($event)"
              >
                <div
                  [class]="bar.thumbClass"
                  [attr.style]="styleString(bar.thumbStyle)"
                  (pointerdown)="bar.onThumbPointerDown($event)"
                  (pointermove)="bar.onThumbPointerMove($event)"
                  (pointerup)="bar.onThumbPointerUp($event)"
                  (pointercancel)="bar.onThumbPointerCancel($event)"
                ></div>
              </div>
            }
          </div>
        </div>
      }
      <ng-container *ngTemplateOutlet="headerTemplate ?? null"></ng-container>
      <div
        [attr.style]="styleString(renderModel().wrapperStyle)"
        role="list"
        [attr.aria-rowcount]="props.items.length"
      >
        @if (props.loading && loadingTemplate) {
          <ng-container *ngTemplateOutlet="loadingTemplate"></ng-container>
        } @else {
          @for (item of snapshot().renderedItems; track item.index) {
            <div
              [attr.style]="styleString(renderModel().getItemStyle(item))"
              [attr.data-index]="item.index"
              role="listitem"
            >
              <ng-container
                *ngTemplateOutlet="itemTemplate ?? null; context: { $implicit: item.item, index: item.index, slot: slotProps(item) }"
              ></ng-container>
            </div>
          }
        }
      </div>
      <ng-container *ngTemplateOutlet="footerTemplate ?? null"></ng-container>
    </div>
  `,
})
export class VirtualScrollComponent<T = unknown> implements AfterViewInit, OnChanges, OnDestroy {
  /** Engine props; `container`/`hostRef` default to this component's host. */
  @Input({ required: true }) props!: VirtualScrollProps<T>;
  /** Extra extensions, fixed for the lifetime of the engine. */
  @Input() extensions: VirtualScrollExtension<T>[] = [];

  @ContentChild('item', { read: TemplateRef }) itemTemplate?: TemplateRef<{
    $implicit: T | undefined;
    index: number;
    slot: ItemSlotProps<T>;
  }>;

  @ContentChild('header', { read: TemplateRef }) headerTemplate?: TemplateRef<unknown>;
  @ContentChild('footer', { read: TemplateRef }) footerTemplate?: TemplateRef<unknown>;
  @ContentChild('loading', { read: TemplateRef }) loadingTemplate?: TemplateRef<unknown>;

  @ViewChild('host') host?: ElementRef<HTMLDivElement>;

  readonly containerId = `virtual-scroll-${ ++nextId }`;

  private readonly injector = inject(Injector);

  private readonly store = createVirtualScrollStore<T>({
    props: { items: [] },
    injector: this.injector,
  });

  readonly snapshot = this.store.snapshot;

  private readonly scrollbars = new VirtualScrollListScrollbars({
    direction: 'vertical',
    virtualScrollbar: undefined,
    isWindowContainer: false,
    renderedWidth: 0,
    renderedHeight: 0,
    scaleX: 1,
    scaleY: 1,
    componentOffset: { x: 0, y: 0 },
    isRtl: false,
    containerId: this.containerId,
    scrollDetails: {
      displayScrollOffset: { x: 0, y: 0 },
      displayViewportSize: { width: 0, height: 0 },
    },
    scrollToOffset: () => {},
  });

  constructor() {
    ensureVirtualScrollbarStyles();
  }

  get scrollbarView() {
    const snapshot = this.snapshot();
    this.scrollbars.update({
      direction: (this.props as VirtualScrollComponentProps<T>)?.direction ?? 'vertical',
      virtualScrollbar: (this.props as VirtualScrollComponentProps<T>)?.virtualScrollbar,
      isWindowContainer: snapshot.isWindowContainer,
      renderedWidth: snapshot.renderedWidth,
      renderedHeight: snapshot.renderedHeight,
      scaleX: snapshot.scaleX,
      scaleY: snapshot.scaleY,
      componentOffset: snapshot.componentOffset,
      isRtl: snapshot.isRtl,
      containerId: this.containerId,
      scrollDetails: snapshot.scrollDetails,
      scrollToOffset: this.store.engine.scrollToOffset,
    });
    return {
      show: this.scrollbars.show,
      vertical: this.scrollbars.vertical,
      horizontal: this.scrollbars.horizontal,
    };
  }

  rootClass(): string {
    return [
      this.scrollbarView.show ? 'virtual-scroll--hide-scrollbar' : '',
    ].filter(Boolean).join(' ');
  }

  ngOnChanges(): void {
    this.store.setProps(this.engineProps());
  }

  ngAfterViewInit(): void {
    this.store.setProps(this.engineProps());
  }

  ngOnDestroy(): void {
    this.store.destroy();
  }

  renderModel() {
    const snapshot = this.snapshot();
    return createRenderModel<T>({
      props: this.engineProps(),
      renderedItems: snapshot.renderedItems,
      renderedVirtualWidth: snapshot.renderedVirtualWidth,
      renderedVirtualHeight: snapshot.renderedVirtualHeight,
      isHydrated: snapshot.isHydrated,
      isRtl: snapshot.isRtl,
      scrollDetails: snapshot.scrollDetails,
    }, this.containerId);
  }

  slotProps(item: RenderedItem<T>): ItemSlotProps<T> {
    const props = this.engineProps();
    return {
      item: item.item,
      index: item.index,
      offset: item.offset,
      columnRange: this.store.engine.columnRange.value,
      gap: props.gap ?? 0,
      columnGap: props.columnGap ?? 0,
      getItemAriaProps: () => ({
        'aria-posinset': item.index + 1,
        'aria-setsize': props.items.length,
      }),
      getColumnWidth: this.store.engine.getColumnWidth,
      getCellAriaProps: (colIndex: number) => ({
        'aria-colindex': colIndex + 1,
      }),
      isSticky: item.isSticky,
      isStickyActive: item.isStickyActive,
      isStickyActiveX: item.isStickyActiveX,
      isStickyActiveY: item.isStickyActiveY,
    };
  }

  styleString(style: Record<string, string | number | undefined>): string {
    return Object.entries(style)
      .filter(([ , value ]) => value !== undefined)
      .map(([ key, value ]) => `${ key.replace(/[A-Z]/g, (letter) => `-${ letter.toLowerCase() }`) }:${ value }`)
      .join(';');
  }

  private engineProps(): VirtualScrollProps<T> {
    const props = this.props ?? { items: [] } as VirtualScrollProps<T>;
    const host = this.host?.nativeElement;
    return {
      ...props,
      ...(props.container || !host
        ? {}
        : { container: host }),
      ...(host
        ? { hostRef: host }
        : {}),
    };
  }
}
