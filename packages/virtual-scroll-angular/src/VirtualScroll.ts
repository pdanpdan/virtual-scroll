import type { AfterViewChecked, AfterViewInit, OnChanges, OnDestroy, OnInit } from '@angular/core';
import type {
  ColumnRange,
  ItemSlotProps,
  LoadDetails,
  ReactivityInstance,
  RenderedItem,
  ScrollDetails,
  VirtualScrollComponentProps,
  VirtualScrollExtension,
} from '@pdanpdan/virtual-scroll-core';
import type { VirtualScrollListController } from '@pdanpdan/virtual-scroll-core/internal';

import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ContentChild,
  ElementRef,
  EventEmitter,
  inject,
  Injector,
  Input,
  Output,
  signal,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { createListController, ensureVirtualScrollbarStyles, VirtualScrollListScrollbars } from '@pdanpdan/virtual-scroll-core/internal';

import { createAngularReactivity } from './reactivity';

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
      [attr.id]="snapshot().containerId"
      [class]="rootClass()"
      [attr.style]="styleString(snapshot().containerStyle)"
      tabindex="0"
      [attr.role]="snapshot().containerRole"
      [attr.aria-label]="snapshot().rootAriaProps['aria-label']"
      [attr.aria-labelledby]="snapshot().rootAriaProps['aria-labelledby']"
      [attr.aria-busy]="snapshot().rootAriaProps['aria-busy']"
      (keydown)="controller.handleKeyDown($event)"
      (pointerdown)="controller.handlePointerDown($event)"
      (pointermove)="controller.handlePointerMove($event)"
      (pointerup)="controller.handlePointerUp($event)"
      (pointercancel)="controller.handlePointerUp($event)"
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

      @if (headerTemplate) {
        <div #header [attr.style]="styleString(snapshot().headerStyle)">
          <ng-container *ngTemplateOutlet="headerTemplate"></ng-container>
        </div>
      }

      <div
        #wrapper
        [class]="wrapperClass()"
        [attr.style]="styleString(snapshot().wrapperStyle)"
        [attr.role]="snapshot().wrapperRole"
        [attr.aria-activedescendant]="snapshot().wrapperAriaProps['aria-activedescendant']"
        [attr.aria-orientation]="snapshot().wrapperAriaProps['aria-orientation']"
        [attr.aria-rowcount]="snapshot().wrapperAriaProps['aria-rowcount']"
        [attr.aria-colcount]="snapshot().wrapperAriaProps['aria-colcount']"
        [attr.aria-setsize]="snapshot().wrapperAriaProps['aria-setsize']"
      >
        @for (item of snapshot().renderedItems; track item.index) {
          <div
            [attr.id]="itemAttrs(item.index)['id']"
            [attr.data-index]="item.index"
            [attr.role]="itemAttrs(item.index)['role']"
            [attr.aria-setsize]="itemAttrs(item.index)['aria-setsize']"
            [attr.aria-posinset]="itemAttrs(item.index)['aria-posinset']"
            [attr.aria-rowindex]="itemAttrs(item.index)['aria-rowindex']"
            [attr.style]="styleString(controller.getItemStyle(item))"
          >
            <ng-container
              *ngTemplateOutlet="itemTemplate ?? null; context: { $implicit: item.item, item: item.item, index: item.index, slot: slotProps(item), isActive: item.index === snapshot().activeIndex, columnRange: snapshot().slotColumnRange, getColumnWidth: controller.getColumnWidth, columnGap: props.columnGap ?? 0 }"
            ></ng-container>
          </div>
        }
      </div>

      @if (loadingTemplate) {
        <div
          #loading
          [attr.style]="styleString(snapshot().loadingStyle)"
          aria-live="polite"
          aria-atomic="true"
        >
          <ng-container *ngTemplateOutlet="loadingTemplate"></ng-container>
        </div>
      }

      @if (footerTemplate) {
        <div #footer [attr.style]="styleString(snapshot().footerStyle)">
          <ng-container *ngTemplateOutlet="footerTemplate"></ng-container>
        </div>
      }
    </div>
  `,
})
export class VirtualScrollComponent<T = unknown> implements OnInit, AfterViewInit, AfterViewChecked, OnChanges, OnDestroy {
  /** Engine props; the controller binds its own host, wrapper, header and footer. */
  @Input({ required: true }) props!: VirtualScrollComponentProps<T>;
  /** Extra extensions, fixed for the lifetime of the engine. */
  @Input() extensions: VirtualScrollExtension<T>[] = [];
  /** Class applied to the scroll container. */
  @Input() className = '';
  /** Class applied to the items wrapper. */
  @Input() wrapperClassName = '';

  /** Emits after every scroll. */
  @Output() readonly scroll = new EventEmitter<ScrollDetails<T>>();
  /** Emits when the visible range changes. */
  @Output() readonly visibleRangeChange = new EventEmitter<{ start: number; end: number; colStart: number; colEnd: number; }>();
  /** Emits when an item is activated from the keyboard. */
  @Output() readonly itemActivate = new EventEmitter<{ index: number; item: T | undefined; }>();
  /** Emits when an infinite-loading threshold is crossed. */
  @Output() readonly load = new EventEmitter<{ direction: 'vertical' | 'horizontal'; details: LoadDetails; }>();

  @ContentChild('item', { read: TemplateRef }) itemTemplate?: TemplateRef<{
    $implicit: T | undefined;
    item: T | undefined;
    index: number;
    slot: ItemSlotProps<T>;
    isActive: boolean;
    columnRange: ColumnRange;
    getColumnWidth: (index: number) => number;
    columnGap: number;
  }>;

  @ContentChild('header', { read: TemplateRef }) headerTemplate?: TemplateRef<unknown>;
  @ContentChild('footer', { read: TemplateRef }) footerTemplate?: TemplateRef<unknown>;
  @ContentChild('loading', { read: TemplateRef }) loadingTemplate?: TemplateRef<unknown>;

  @ViewChild('host', { read: ElementRef }) host?: ElementRef<HTMLDivElement>;
  @ViewChild('wrapper', { read: ElementRef }) wrapper?: ElementRef<HTMLDivElement>;
  @ViewChild('header', { read: ElementRef }) headerEl?: ElementRef<HTMLDivElement>;
  @ViewChild('footer', { read: ElementRef }) footerEl?: ElementRef<HTMLDivElement>;
  @ViewChild('loading', { read: ElementRef }) loadingEl?: ElementRef<HTMLDivElement>;

  readonly containerId = `virtual-scroll-${ ++nextId }`;

  get controller(): VirtualScrollListController<T> {
    return this._controller;
  }

  readonly snapshot;

  private readonly scrollbars: VirtualScrollListScrollbars;
  private readonly controllerReactor: ReactivityInstance;
  private readonly reactor: ReactivityInstance;

  private _controller: VirtualScrollListController<T>;
  private unsubscribe?: () => void;
  private itemIndexes = new Set<number>();

  constructor() {
    ensureVirtualScrollbarStyles();
    const injector = inject(Injector);
    this.controllerReactor = createAngularReactivity(injector);
    this.reactor = createAngularReactivity();
    this._controller = this.createController({ items: [] }, []);
    this.snapshot = signal(this._controller.getSnapshot());
    this.scrollbars = new VirtualScrollListScrollbars({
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
    }, this.reactor);
    this.unsubscribe = this._controller.subscribe(() => {
      this.snapshot.set(this._controller.getSnapshot());
      this.syncScrollbars();
    });
    this.syncScrollbars();
  }

  ngOnInit(): void {
    if (this.extensions.length > 0) {
      this.unsubscribe?.();
      this._controller = this.createController(
        (this.props ?? { items: [] }) as VirtualScrollComponentProps<T>,
        this.extensions,
      );
      this.unsubscribe = this._controller.subscribe(() => {
        this.snapshot.set(this._controller.getSnapshot());
        this.syncScrollbars();
      });
      this.snapshot.set(this._controller.getSnapshot());
      this.syncScrollbars();
    }
  }

  private createController(
    props: VirtualScrollComponentProps<T>,
    extensions: VirtualScrollExtension<T>[],
  ): VirtualScrollListController<T> {
    return createListController<T>({
      props,
      containerId: this.containerId,
      ...(extensions.length > 0
        ? { extensions }
        : {}),
      onScroll: (details) => this.scroll.emit(details),
      onVisibleRangeChange: (range) => this.visibleRangeChange.emit(range),
      onLoad: (direction, details) => this.load.emit({ direction, details }),
      onItemActivate: (index, item) => this.itemActivate.emit({ index, item }),
    }, this.controllerReactor);
  }

  get scrollbarView() {
    return {
      show: this.scrollbars.show,
      vertical: this.scrollbars.vertical,
      horizontal: this.scrollbars.horizontal,
    };
  }

  private syncScrollbars(): void {
    const snapshot = this.snapshot();
    this.scrollbars.update({
      direction: this.props?.direction ?? 'vertical',
      virtualScrollbar: this.props?.virtualScrollbar,
      isWindowContainer: snapshot.isWindowContainer,
      renderedWidth: snapshot.renderedWidth,
      renderedHeight: snapshot.renderedHeight,
      scaleX: this.controller.engine.scaleX.value,
      scaleY: this.controller.engine.scaleY.value,
      componentOffset: snapshot.componentOffset,
      isRtl: snapshot.isRtl,
      containerId: this.containerId,
      scrollDetails: snapshot.scrollDetails,
      scrollToOffset: this.controller.scrollToOffset,
    });
  }

  rootClass(): string {
    return [
      this.scrollbarView.show ? 'virtual-scroll--hide-scrollbar' : '',
      this.className,
    ].filter(Boolean).join(' ');
  }

  wrapperClass(): string {
    return [ 'virtual-scroll-wrapper', this.wrapperClassName ].filter(Boolean).join(' ');
  }

  ngOnChanges(): void {
    if (this.props) {
      this.controller.updateProps(this.props);
    }
  }

  ngAfterViewInit(): void {
    this.syncRefs();
    this.controller.updateProps(this.props ?? { items: [] } as VirtualScrollComponentProps<T>);
    this.controller.mount();
    this.syncItems();
  }

  ngAfterViewChecked(): void {
    this.syncRefs();
    this.syncItems();
  }

  ngOnDestroy(): void {
    this.unsubscribe?.();
    this.controller.unmount();
  }

  itemAttrs(index: number): Record<string, string | number | undefined> {
    return this.controller.getItemAttrs(index);
  }

  slotProps(item: RenderedItem<T>): ItemSlotProps<T> {
    return this.controller.getItemSlotProps(item);
  }

  styleString(style: Record<string, string | number | undefined>): string {
    return Object.entries(style)
      .filter(([ , value ]) => value !== undefined)
      .map(([ key, value ]) => `${ key.replace(/[A-Z]/g, (letter) => `-${ letter.toLowerCase() }`) }:${ value }`)
      .join(';');
  }

  private syncRefs(): void {
    this.controller.setHost(this.host?.nativeElement ?? null);
    this.controller.setWrapper(this.wrapper?.nativeElement ?? null);
    this.controller.setHeader(this.headerEl?.nativeElement ?? null);
    this.controller.setFooter(this.footerEl?.nativeElement ?? null);
    this.controller.setLoading(this.loadingEl?.nativeElement ?? null);
  }

  private syncItems(): void {
    const host = this.host?.nativeElement;
    if (!host) {
      return;
    }
    const seen = new Set<number>();
    for (const element of host.querySelectorAll<HTMLElement>('.virtual-scroll-wrapper > [data-index]')) {
      const index = Number(element.dataset.index);
      if (Number.isInteger(index)) {
        seen.add(index);
        this.controller.setItemRef(element, index);
      }
    }
    for (const index of this.itemIndexes) {
      if (!seen.has(index)) {
        this.controller.setItemRef(null, index);
      }
    }
    this.itemIndexes = seen;
  }
}
