import type { AfterViewChecked, AfterViewInit, OnChanges, OnDestroy } from '@angular/core';
import type {
  LoadDetails,
  ScrollDetails,
  VirtualScrollTableComponentProps,
} from '@pdanpdan/virtual-scroll-core';
import type {
  VirtualScrollTableController,
} from '@pdanpdan/virtual-scroll-core/internal';

import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  ContentChild,
  DestroyRef,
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
import { DefaultReactivity } from '@pdanpdan/virtual-scroll-core';
import { createVirtualScrollTable, ensureVirtualScrollTableStyles } from '@pdanpdan/virtual-scroll-core/internal';

let nextTableId = 0;

/**
 * Angular table with native table semantics, flow mode and virtual rows.
 *
 * ```html
 * <virtual-scroll-table [props]="{ items, itemSize: 40 }">
 *   <ng-template #item let-item let-slot="slot">{{ item.label }}</ng-template>
 * </virtual-scroll-table>
 * ```
 */
@Component({
  selector: 'virtual-scroll-table',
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
      [attr.aria-label]="snapshot().rootAriaProps['aria-label']"
      [attr.aria-labelledby]="snapshot().rootAriaProps['aria-labelledby']"
      [attr.aria-busy]="snapshot().rootAriaProps['aria-busy']"
      [attr.aria-rowcount]="snapshot().wrapperAriaProps['aria-rowcount']"
      [attr.aria-activedescendant]="snapshot().wrapperAriaProps['aria-activedescendant']"
      [attr.aria-colcount]="snapshot().wrapperAriaProps['aria-colcount']"
      (keydown)="controller.handleKeyDown($event)"
      (pointerdown)="controller.handlePointerDown($event)"
      (pointermove)="controller.handlePointerMove($event)"
      (pointerup)="controller.handlePointerUp($event)"
      (pointercancel)="controller.handlePointerUp($event)"
    >
      @if (snapshot().showVirtualScrollbars) {
        <div class="virtual-scroll-scrollbar-container" aria-hidden="true">
          <div
            class="virtual-scroll-scrollbar-viewport"
            [attr.style]="styleString({
              inlineSize: snapshot().scrollDetails.displayViewportSize.width + 'px',
              blockSize: snapshot().scrollDetails.displayViewportSize.height + 'px',
              insetInlineStart: (-snapshot().scrollbarOffset.x) + 'px',
              insetBlockStart: (-snapshot().scrollbarOffset.y) + 'px',
              '--vsi-scrollbar-has-cross-gap': (props.direction ?? 'vertical') === 'both' ? 1 : 0
            })"
          >
            @if (snapshot().verticalScrollbar; as bar) {
              <ng-container *ngTemplateOutlet="scrollbarTemplate ?? null; context: { $implicit: bar }"></ng-container>
              @if (!scrollbarTemplate) {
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
                  (mousedown)="bar.onTrackClick($event)"
                >
                  <div
                    role="presentation"
                    [class]="bar.thumbClass"
                    [attr.style]="styleString(bar.thumbStyle)"
                    (pointerdown)="bar.onThumbPointerDown($event)"
                    (pointermove)="bar.onThumbPointerMove($event)"
                    (pointerup)="bar.onThumbPointerUp($event)"
                    (pointercancel)="bar.onThumbPointerCancel($event)"
                  ></div>
                </div>
              }
            }
            @if (snapshot().horizontalScrollbar; as bar) {
              <ng-container *ngTemplateOutlet="scrollbarTemplate ?? null; context: { $implicit: bar }"></ng-container>
              @if (!scrollbarTemplate) {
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
                  (mousedown)="bar.onTrackClick($event)"
                >
                  <div
                    role="presentation"
                    [class]="bar.thumbClass"
                    [attr.style]="styleString(bar.thumbStyle)"
                    (pointerdown)="bar.onThumbPointerDown($event)"
                    (pointermove)="bar.onThumbPointerMove($event)"
                    (pointerup)="bar.onThumbPointerUp($event)"
                    (pointercancel)="bar.onThumbPointerCancel($event)"
                  ></div>
                </div>
              }
            }
            @if (snapshot().tableHorizontalScrollbar; as bar) {
              <ng-container *ngTemplateOutlet="scrollbarTemplate ?? null; context: { $implicit: bar }"></ng-container>
              @if (!scrollbarTemplate) {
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
                  (mousedown)="bar.onTrackClick($event)"
                >
                  <div
                    role="presentation"
                    [class]="bar.thumbClass"
                    [attr.style]="styleString(bar.thumbStyle)"
                    (pointerdown)="bar.onThumbPointerDown($event)"
                    (pointermove)="bar.onThumbPointerMove($event)"
                    (pointerup)="bar.onThumbPointerUp($event)"
                    (pointercancel)="bar.onThumbPointerCancel($event)"
                  ></div>
                </div>
              }
            }
          </div>
        </div>
      }

      <table
        #tableEl
        [class]="tableClass()"
        [attr.style]="styleString(snapshot().flowTableStyle)"
      >
        @if (snapshot().flowColgroup; as widths) {
          <colgroup>
            @for (width of widths; track $index) {
              <col [style.width.px]="width" />
            }
          </colgroup>
        }

        @if (headerTemplate) {
          <thead
            #header
            [class]="headerClass()"
          >
            <ng-container *ngTemplateOutlet="headerTemplate"></ng-container>
          </thead>
        }

        <tbody
          #wrapper
          [class]="wrapperClass()"
          [attr.style]="styleString(snapshot().wrapperStyle)"
        >
          @if (!snapshot().isFlowTable) {
            <tr class="virtual-scroll-spacer" [attr.style]="styleString(snapshot().spacerStyle)">
              <td style="padding:0;border:none;height:inherit"></td>
            </tr>
          }
          @if (snapshot().isFlowTable && snapshot().flowSpacers && snapshot().flowSpacers!.top > 0) {
            <tr class="virtual-scroll-spacer virtual-scroll-spacer--flow">
              <td [style.height.px]="snapshot().flowSpacers!.top"></td>
            </tr>
          }

          @for (item of snapshot().renderedItems; track item.index) {
            <tr
              [attr.id]="snapshot().getItemAttrs(item.index)['id']"
              [attr.data-index]="item.index"
              [attr.role]="snapshot().getItemAttrs(item.index)['role']"
              [attr.aria-rowindex]="snapshot().getItemAttrs(item.index)['aria-rowindex']"
              [class]="rowClass(item)"
              [attr.style]="styleString(snapshot().getItemStyle(item, snapshot().isFlowTable))"
            >
              <ng-container
                *ngTemplateOutlet="itemTemplate ?? null; context: { $implicit: item.item, item: item, index: item.index, slot: snapshot().getItemSlotProps(item), isActive: item.index === snapshot().activeIndex }"
              ></ng-container>
              @if (snapshot().isDebug) {
                <td class="virtual-scroll-debug-info">#{{ item.index }} ({{ Math.round(item.offset.x) }}, {{ Math.round(item.offset.y) }})</td>
              }
            </tr>
          }

          @if (snapshot().isFlowTable && snapshot().flowSpacers && snapshot().flowSpacers!.bottom > 0) {
            <tr class="virtual-scroll-spacer virtual-scroll-spacer--flow">
              <td [style.height.px]="snapshot().flowSpacers!.bottom"></td>
            </tr>
          }

          @if (loadingTemplate) {
            <tr #loading [class]="loadingClass()" aria-live="polite" aria-atomic="true">
              <td [attr.style]="styleString(snapshot().loadingStyle)">
                <ng-container *ngTemplateOutlet="loadingTemplate"></ng-container>
              </td>
            </tr>
          }
        </tbody>

        @if (footerTemplate) {
          <tfoot
            #footer
            [class]="footerClass()"
          >
            <ng-container *ngTemplateOutlet="footerTemplate"></ng-container>
          </tfoot>
        }
      </table>

      <div class="virtual-scroll-live-region" aria-live="polite">{{ snapshot().liveMessage }}</div>
    </div>
  `,
})
export class VirtualScrollTableComponent<T = unknown> implements AfterViewInit, AfterViewChecked, OnChanges, OnDestroy {
  /** Table props; the component owns its semantic tags. */
  @Input({ required: true }) props!: VirtualScrollTableComponentProps<T>;
  /** Class applied to the scroll container. */
  @Input() className = '';
  /** Class applied to the tbody wrapper. */
  @Input() wrapperClassName = '';

  /** Emits after every scroll. */
  @Output() readonly scroll = new EventEmitter<ScrollDetails<T>>();
  /** Emits when the visible range changes. */
  @Output() readonly visibleRangeChange = new EventEmitter<{ start: number; end: number; colStart: number; colEnd: number; }>();
  /** Emits when an infinite-loading threshold is crossed. */
  @Output() readonly load = new EventEmitter<{ direction: 'vertical' | 'horizontal'; details: LoadDetails; }>();
  /** Emits when a row is activated from the keyboard. */
  @Output() readonly itemActivate = new EventEmitter<{ index: number; item: T | undefined; }>();

  @ContentChild('item', { read: TemplateRef }) itemTemplate?: TemplateRef<unknown>;
  @ContentChild('header', { read: TemplateRef }) headerTemplate?: TemplateRef<unknown>;
  @ContentChild('footer', { read: TemplateRef }) footerTemplate?: TemplateRef<unknown>;
  @ContentChild('loading', { read: TemplateRef }) loadingTemplate?: TemplateRef<unknown>;
  @ContentChild('scrollbar', { read: TemplateRef }) scrollbarTemplate?: TemplateRef<unknown>;

  @ViewChild('host', { read: ElementRef }) host?: ElementRef<HTMLElement>;
  @ViewChild('wrapper', { read: ElementRef }) wrapper?: ElementRef<HTMLElement>;
  @ViewChild('header', { read: ElementRef }) headerEl?: ElementRef<HTMLElement>;
  @ViewChild('footer', { read: ElementRef }) footerEl?: ElementRef<HTMLElement>;
  @ViewChild('loading', { read: ElementRef }) loadingEl?: ElementRef<HTMLElement>;
  @ViewChild('tableEl', { read: ElementRef }) tableEl?: ElementRef<HTMLElement>;

  readonly containerId = `vs-table-${ ++nextTableId }`;
  readonly Math = Math;

  private readonly destroyRef = inject(DestroyRef);

  private readonly reactor = new DefaultReactivity();

  readonly controller: VirtualScrollTableController<T>;

  readonly snapshot;

  private unsubscribe?: () => void;
  private rowIndexes = new Set<number>();

  constructor() {
    const injector = inject(Injector);
    this.reactor.nextTick = <V = void>(callback?: () => V): Promise<V> => {
      const { promise, resolve } = Promise.withResolvers<V>();
      afterNextRender(() => resolve(callback?.() as V), { injector });
      return promise;
    };
    ensureVirtualScrollTableStyles();
    this.controller = createVirtualScrollTable<T>({
      props: { items: [] },
      containerId: this.containerId,
      reactivity: this.reactor,
      onScroll: (details) => this.scroll.emit(details),
      onVisibleRangeChange: (range) => this.visibleRangeChange.emit(range),
      onLoad: (direction, details) => this.load.emit({ direction, details }),
      onItemActivate: (index, item) => this.itemActivate.emit({ index, item }),
    });
    this.snapshot = signal(this.controller.getSnapshot());
    this.unsubscribe = this.controller.subscribe(() => this.snapshot.set(this.controller.getSnapshot()));
    afterNextRender(() => {
      this.syncRefs();
      this.controller.mount();
    }, { injector });
    this.destroyRef.onDestroy(() => {
      this.unsubscribe?.();
      this.controller.unmount();
    });
  }

  ngOnChanges(): void {
    if (this.props) {
      this.controller.updateProps(this.props);
    }
  }

  ngAfterViewInit(): void {
    this.syncRefs();
  }

  ngAfterViewChecked(): void {
    this.syncRefs();
    this.syncRows();
  }

  ngOnDestroy(): void {
    this.unsubscribe?.();
    this.controller.unmount();
  }

  rootClass(): string {
    const state = this.snapshot();
    return [
      'virtual-scroll-container',
      `virtual-scroll--${ this.props?.direction ?? 'vertical' }`,
      state.isHydrated ? 'virtual-scroll--hydrated' : '',
      state.isWindowContainer ? 'virtual-scroll--window' : '',
      state.isFlowTable ? 'virtual-scroll--flow' : '',
      state.flowColgroup ? 'virtual-scroll--flow-fixed' : '',
      state.showVirtualScrollbars ? 'virtual-scroll--hide-scrollbar' : '',
      this.className,
    ].filter(Boolean).join(' ');
  }

  tableClass(): string {
    const state = this.snapshot();
    return state.isFlowTable
      ? [
        'virtual-scroll-flow-table',
        'virtual-scroll--flow',
        state.flowColgroup ? 'virtual-scroll--flow-fixed' : '',
      ].filter(Boolean).join(' ')
      : [ 'virtual-scroll--table', 'virtual-scroll--flow' ].filter(Boolean).join(' ');
  }

  wrapperClass(): string {
    return [ 'virtual-scroll-wrapper', this.wrapperClassName ].filter(Boolean).join(' ');
  }

  headerClass(): string {
    return [
      'virtual-scroll-header',
      this.props?.stickyHeader ? 'virtual-scroll--sticky' : '',
    ].filter(Boolean).join(' ');
  }

  footerClass(): string {
    return [
      'virtual-scroll-footer',
      this.props?.stickyFooter ? 'virtual-scroll--sticky' : '',
    ].filter(Boolean).join(' ');
  }

  loadingClass(): string {
    return [
      'virtual-scroll-loading',
      this.props?.loading ? '' : 'virtual-scroll-loading--hidden',
    ].filter(Boolean).join(' ');
  }

  rowClass(item: { index: number; isStickyActive?: boolean | undefined; }): string {
    return [
      'virtual-scroll-item',
      item.isStickyActive ? 'virtual-scroll--sticky' : '',
      item.index === this.snapshot().activeIndex
        ? 'virtual-scroll--active'
        : '',
      this.snapshot().isDebug
        ? 'virtual-scroll--debug'
        : '',
    ].filter(Boolean).join(' ');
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
    this.controller.setFlowTable(this.tableEl?.nativeElement ?? null);
  }

  private syncRows(): void {
    const host = this.host?.nativeElement;
    if (!host) {
      return;
    }
    const seen = new Set<number>();
    for (const row of host.querySelectorAll<HTMLElement>('tr.virtual-scroll-item')) {
      const index = Number(row.dataset.index);
      if (Number.isInteger(index)) {
        seen.add(index);
        this.controller.setItemRef(row, index);
      }
    }
    for (const index of this.rowIndexes) {
      if (!seen.has(index)) {
        this.controller.setItemRef(null, index);
      }
    }
    this.rowIndexes = seen;
  }
}
