import type { AfterViewChecked, AfterViewInit, OnChanges, OnDestroy } from '@angular/core';
import type { MasonryScrollDetails, VirtualScrollMasonryComponentProps } from '@pdanpdan/virtual-scroll-core';
import type { VirtualScrollMasonryController } from '@pdanpdan/virtual-scroll-core/internal';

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
import { createVirtualScrollMasonryComponent, ensureVirtualScrollTableStyles } from '@pdanpdan/virtual-scroll-core/internal';

let nextMasonryId = 0;

/**
 * Angular masonry grid with virtualized, responsively re-flowed cards.
 */
@Component({
  selector: 'virtual-scroll-masonry',
  standalone: true,
  imports: [ NgTemplateOutlet ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      #host
      [attr.id]="snapshot().containerId"
      [class]="rootClass()"
      style="position:relative;block-size:100%;inline-size:100%"
      tabindex="0"
      [attr.role]="snapshot().containerRole"
      [attr.aria-label]="snapshot().rootAriaProps['aria-label']"
      [attr.aria-labelledby]="snapshot().rootAriaProps['aria-labelledby']"
    >
      @if (snapshot().scrollbar; as bar) {
        <div class="virtual-scroll-scrollbar-container" aria-hidden="true">
          <div class="virtual-scroll-scrollbar-viewport" [attr.style]="styleString(snapshot().viewportStyle)">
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
          </div>
        </div>
      }

      <div [class]="wrapperClass()" [attr.style]="styleString(snapshot().wrapperStyle)" [attr.role]="snapshot().wrapperRole">
        @for (card of snapshot().renderedCards; track card.index) {
          <div
            [attr.data-index]="card.index"
            [class]="cardClass()"
            [attr.style]="styleString(snapshot().getCardStyle(card))"
            [attr.role]="snapshot().itemRole"
          >
            <ng-container
              *ngTemplateOutlet="itemTemplate ?? null; context: { $implicit: card.item, item: card.item, index: card.index, column: card.column, x: card.x, y: card.y, width: card.width, height: card.height }"
            ></ng-container>
            @if (snapshot().isDebug) {
              <div class="virtual-scroll-debug-info">#{{ card.index }} ({{ Math.round(card.x) }}, {{ Math.round(card.y) }})</div>
            }
          </div>
        }
      </div>
    </div>
  `,
})
export class VirtualScrollMasonryComponent<T = unknown> implements AfterViewInit, AfterViewChecked, OnChanges, OnDestroy {
  /** Masonry props; `hostRef` defaults to this component's host. */
  @Input({ required: true }) props!: VirtualScrollMasonryComponentProps<T>;
  /** Class applied to the scroll container. */
  @Input() className = '';
  /** Class applied to the card wrapper. */
  @Input() wrapperClassName = '';

  /** Emits after every scroll. */
  @Output() readonly scroll = new EventEmitter<MasonryScrollDetails<T>>();

  @ContentChild('item', { read: TemplateRef }) itemTemplate?: TemplateRef<unknown>;
  @ContentChild('scrollbar', { read: TemplateRef }) scrollbarTemplate?: TemplateRef<unknown>;

  @ViewChild('host', { read: ElementRef }) host?: ElementRef<HTMLElement>;

  readonly containerId = `vs-masonry-${ ++nextMasonryId }`;
  readonly Math = Math;

  private readonly destroyRef = inject(DestroyRef);

  private readonly reactor = new DefaultReactivity();

  readonly controller: VirtualScrollMasonryController<T>;

  readonly snapshot;

  private unsubscribe?: () => void;
  private cardIndexes = new Set<number>();

  constructor() {
    const injector = inject(Injector);
    this.reactor.nextTick = <V = void>(callback?: () => V): Promise<V> => {
      const { promise, resolve } = Promise.withResolvers<V>();
      afterNextRender(() => resolve(callback?.() as V), { injector });
      return promise;
    };
    ensureVirtualScrollTableStyles();
    this.controller = createVirtualScrollMasonryComponent<T>({
      props: {
        items: [],
        itemHeight: () => 0,
      },
      containerId: this.containerId,
      reactivity: this.reactor,
      onScroll: (details) => this.scroll.emit(details),
    });
    this.snapshot = signal(this.controller.getSnapshot());
    this.unsubscribe = this.controller.subscribe(() => this.snapshot.set(this.controller.getSnapshot()));
    afterNextRender(() => {
      this.controller.setHost(this.host?.nativeElement ?? null);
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
    this.controller.setHost(this.host?.nativeElement ?? null);
  }

  ngAfterViewChecked(): void {
    this.controller.setHost(this.host?.nativeElement ?? null);
    this.syncCards();
  }

  ngOnDestroy(): void {
    this.unsubscribe?.();
    this.controller.unmount();
  }

  rootClass(): string {
    return [
      'virtual-scroll-container',
      'virtual-scroll--vertical',
      'virtual-scroll--masonry',
      this.props?.virtualScrollbar === true
        ? 'virtual-scroll--hide-scrollbar'
        : '',
      this.className,
    ].filter(Boolean).join(' ');
  }

  wrapperClass(): string {
    return [ 'virtual-scroll-wrapper', this.wrapperClassName ].filter(Boolean).join(' ');
  }

  cardClass(): string {
    return [
      'virtual-scroll-item',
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

  private syncCards(): void {
    const host = this.host?.nativeElement;
    if (!host) {
      return;
    }
    const seen = new Set<number>();
    for (const card of host.querySelectorAll<HTMLElement>('.virtual-scroll-wrapper > .virtual-scroll-item')) {
      const index = Number(card.dataset.index);
      if (Number.isInteger(index)) {
        seen.add(index);
        this.controller.setCardRef(card, index);
      }
    }
    for (const index of this.cardIndexes) {
      if (!seen.has(index)) {
        this.controller.setCardRef(null, index);
      }
    }
    this.cardIndexes = seen;
  }
}
