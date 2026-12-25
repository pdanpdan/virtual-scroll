import type { OnChanges } from '@angular/core';

import { Component, Input } from '@angular/core';
import { DefaultReactivity } from '@pdanpdan/virtual-scroll-core';
import { ensureVirtualScrollbarStyles, VirtualScrollbarViewModel } from '@pdanpdan/virtual-scroll-core/internal';

function styleString(style: Record<string, string | number | undefined>): string {
  return Object.entries(style)
    .filter(([ , value ]) => value !== undefined)
    .map(([ key, value ]) => `${ key.replace(/[A-Z]/g, (letter) => `-${ letter.toLowerCase() }`) }:${ value }`)
    .join(';');
}

/** One-axis scrollbar for Angular. */
@Component({
  selector: 'virtual-scrollbar',
  standalone: true,
  template: `
    <div
      [class]="trackClass()"
      [attr.style]="trackStyle()"
      [attr.role]="view.trackAttrs['role']"
      [attr.aria-label]="view.trackAttrs['aria-label']"
      [attr.aria-orientation]="view.trackAttrs['aria-orientation']"
      [attr.aria-valuenow]="view.trackAttrs['aria-valuenow']"
      [attr.aria-valuemin]="view.trackAttrs['aria-valuemin']"
      [attr.aria-valuemax]="view.trackAttrs['aria-valuemax']"
      [attr.aria-controls]="view.trackAttrs['aria-controls']"
      [attr.tabindex]="view.trackAttrs['tabindex']"
      (mousedown)="view.onTrackMouseDown($event)"
    >
      <div
        [class]="view.thumbClass"
        [attr.style]="thumbStyle()"
        (pointerdown)="view.onThumbPointerDown($event)"
        (pointermove)="view.onThumbPointerMove($event)"
        (pointerup)="view.onThumbPointerUp($event)"
        (pointercancel)="view.onThumbPointerCancel($event)"
      ></div>
    </div>
  `,
})
export class VirtualScrollbarComponent implements OnChanges {
  /** Scroll axis. */
  @Input() axis: 'vertical' | 'horizontal' = 'vertical';
  /** Total scrollable size (DU). */
  @Input({ required: true }) totalSize = 0;
  /** Current scroll position (DU). */
  @Input() position = 0;
  /** Viewport size (DU). */
  @Input() viewportSize = 0;
  /** Extra class for the track. */
  @Input() className = '';
  /** Scrolls to a thumb offset (DU). */
  @Input() scrollToOffset: ((offset: number) => void) | undefined = undefined;
  /** Id of the scroll container this scrollbar controls. */
  @Input() containerId: string | undefined = undefined;
  /** Whether the container is in RTL mode. */
  @Input() isRtl = false;
  /** Accessible label for the track. */
  @Input() ariaLabel: string | undefined = undefined;

  private readonly reactor = new DefaultReactivity();
  private readonly model = new VirtualScrollbarViewModel(this.input(), this.reactor);

  constructor() {
    ensureVirtualScrollbarStyles();
  }

  ngOnChanges(): void {
    this.model.update(this.input());
  }

  get view() {
    this.model.update(this.input());
    return this.model.view;
  }

  trackClass(): string {
    return [ this.view.trackClass, this.className ].filter(Boolean).join(' ');
  }

  trackStyle(): string {
    return styleString(this.view.trackStyle);
  }

  thumbStyle(): string {
    return styleString(this.view.thumbStyle);
  }

  private input() {
    return {
      axis: this.axis,
      totalSize: this.totalSize,
      position: this.position,
      viewportSize: this.viewportSize,
      containerId: this.containerId,
      isRtl: this.isRtl,
      ariaLabel: this.ariaLabel,
      scrollToOffset: (offset: number) => this.scrollToOffset?.(offset),
    };
  }
}
