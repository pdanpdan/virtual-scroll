/**
 * Framework-neutral view model for one virtual scrollbar.
 *
 * Adapters keep one instance per scrollbar, pass the current geometry on every
 * render, and spread the returned track and thumb bags. Drag state lives in the
 * instance, so it survives the re-render that follows each scroll update.
 */

import type { ReactivityInstance, Ref } from './reactivity-ambient';
import type { UseVirtualScrollbarProps } from './scrollbar';

import { computed, ref, withReactivity } from './reactivity-ambient';
import { useVirtualScrollbar } from './scrollbar';
import { scrollbarOffsetToVirtual } from './utils/virtual-scroll-logic';

/** Track and thumb props an adapter binds to its DOM elements. */
export interface VirtualScrollbarView {
  trackClass: string;
  trackStyle: Record<string, string | number | undefined>;
  trackAttrs: Record<string, string | number | undefined>;
  thumbClass: string;
  thumbStyle: Record<string, string | number | undefined>;
  onTrackMouseDown: (event: MouseEvent) => void;
  onThumbPointerDown: (event: PointerEvent) => void;
  onThumbPointerMove: (event: PointerEvent) => void;
  onThumbPointerUp: (event: PointerEvent) => void;
  onThumbPointerCancel: (event: PointerEvent) => void;
}

/** One scrollbar's state and geometry, reusable across frameworks. */
export class VirtualScrollbarViewModel {
  private readonly input: Ref<UseVirtualScrollbarProps>;
  private readonly state: ReturnType<typeof useVirtualScrollbar>;

  constructor(input: UseVirtualScrollbarProps, reactivity?: ReactivityInstance) {
    let inputRef!: Ref<UseVirtualScrollbarProps>;
    let state!: ReturnType<typeof useVirtualScrollbar>;
    const init = () => {
      inputRef = ref<UseVirtualScrollbarProps>({
        axis: 'vertical',
        totalSize: 0,
        position: 0,
        viewportSize: 0,
        /* v8 ignore next -- replaced by the constructor before the first view */
        scrollToOffset: () => {},
      });
      state = useVirtualScrollbar(computed(() => inputRef.value));
    };
    if (reactivity) {
      withReactivity(reactivity, init);
    } else {
      init();
    }
    this.input = inputRef;
    this.state = state;
    this.input.value = input;
  }

  /** Replaces the geometry; keeps drag state across renders. */
  update(input: UseVirtualScrollbarProps): void {
    this.input.value = input;
  }

  /** Track and thumb props for the current geometry. */
  get view(): VirtualScrollbarView {
    const track = this.state.trackProps.value as Record<string, unknown>;
    const thumb = this.state.thumbProps.value as Record<string, unknown>;

    return {
      trackClass: (track.class as string[]).join(' '),
      trackStyle: track.style as Record<string, string | number | undefined>,
      trackAttrs: {
        role: track.role as string,
        'aria-label': track[ 'aria-label' ] as string,
        'aria-orientation': track[ 'aria-orientation' ] as string,
        'aria-valuenow': track[ 'aria-valuenow' ] as number,
        'aria-valuemin': track[ 'aria-valuemin' ] as number,
        'aria-valuemax': track[ 'aria-valuemax' ] as number,
        'aria-controls': track[ 'aria-controls' ] as string,
        tabindex: track.tabindex as number,
      },
      thumbClass: (thumb.class as string[]).join(' '),
      thumbStyle: thumb.style as Record<string, string | number | undefined>,
      onTrackMouseDown: track.onMousedown as (event: MouseEvent) => void,
      onThumbPointerDown: thumb.onPointerdown as (event: PointerEvent) => void,
      onThumbPointerMove: thumb.onPointermove as (event: PointerEvent) => void,
      onThumbPointerUp: thumb.onPointerup as (event: PointerEvent) => void,
      onThumbPointerCancel: thumb.onPointercancel as (event: PointerEvent) => void,
    };
  }
}

/** Geometry the list component controller passes on each render. */
export interface VirtualScrollListScrollbarParams {
  direction: 'vertical' | 'horizontal' | 'both';
  virtualScrollbar: boolean | undefined;
  isWindowContainer: boolean;
  renderedWidth: number;
  renderedHeight: number;
  scaleX: number;
  scaleY: number;
  componentOffset: { x: number; y: number; };
  isRtl: boolean;
  containerId: string;
  scrollDetails: {
    displayScrollOffset: { x: number; y: number; };
    displayViewportSize: { width: number; height: number; };
  };
  scrollToOffset: (x?: number | null, y?: number | null) => void;
}

/** Both axes of a list's overlay scrollbars, with the shared visibility rules. */
export class VirtualScrollListScrollbars {
  private params: VirtualScrollListScrollbarParams;
  private readonly verticalModel: VirtualScrollbarViewModel;
  private readonly horizontalModel: VirtualScrollbarViewModel;

  constructor(params: VirtualScrollListScrollbarParams, reactivity?: ReactivityInstance) {
    this.params = params;
    this.verticalModel = new VirtualScrollbarViewModel(this.input('vertical'), reactivity);
    this.horizontalModel = new VirtualScrollbarViewModel(this.input('horizontal'), reactivity);
  }

  update(params: VirtualScrollListScrollbarParams): void {
    this.params = params;
    this.verticalModel.update(this.input('vertical'));
    this.horizontalModel.update(this.input('horizontal'));
  }

  get show(): boolean {
    return !this.params.isWindowContainer
      && (this.params.virtualScrollbar === true || this.params.scaleX !== 1 || this.params.scaleY !== 1);
  }

  get vertical(): VirtualScrollbarView | null {
    return this.show
      && this.params.direction !== 'horizontal'
      && this.params.renderedHeight > this.params.scrollDetails.displayViewportSize.height
      ? this.verticalModel.view
      : null;
  }

  get horizontal(): VirtualScrollbarView | null {
    return this.show
      && this.params.direction !== 'vertical'
      && this.params.renderedWidth > this.params.scrollDetails.displayViewportSize.width
      ? this.horizontalModel.view
      : null;
  }

  private input(axis: 'vertical' | 'horizontal'): UseVirtualScrollbarProps {
    const isVertical = axis === 'vertical';
    const { displayScrollOffset, displayViewportSize } = this.params.scrollDetails;
    return {
      axis,
      totalSize: isVertical ? this.params.renderedHeight : this.params.renderedWidth,
      position: isVertical ? displayScrollOffset.y : displayScrollOffset.x,
      viewportSize: isVertical ? displayViewportSize.height : displayViewportSize.width,
      containerId: this.params.containerId,
      isRtl: this.params.isRtl,
      scrollToOffset: (offset: number) => this.scrollToOffset(axis, offset),
    };
  }

  /** Converts a display-pixel thumb offset to the engine's virtual offset. */
  scrollToOffset(axis: 'vertical' | 'horizontal', offset: number): void {
    const isVertical = axis === 'vertical';
    const { displayViewportSize } = this.params.scrollDetails;
    const virtual = scrollbarOffsetToVirtual(
      offset,
      isVertical ? this.params.renderedHeight : this.params.renderedWidth,
      isVertical ? displayViewportSize.height : displayViewportSize.width,
      isVertical ? this.params.componentOffset.y : this.params.componentOffset.x,
      isVertical ? this.params.scaleY : this.params.scaleX,
    );
    if (virtual === null) {
      this.params.scrollToOffset(isVertical ? null : Number.POSITIVE_INFINITY, isVertical ? Number.POSITIVE_INFINITY : null);
      return;
    }
    this.params.scrollToOffset(isVertical ? null : virtual, isVertical ? virtual : null);
  }
}
