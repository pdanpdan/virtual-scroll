import type { VueRefs } from '../reactivity';
import type {
  UseVirtualScrollReturn as CoreUseVirtualScrollReturn,
  VirtualScrollExtension,
  VirtualScrollProps,
} from '@pdanpdan/virtual-scroll-core';
import type { MaybeRefOrGetter } from 'vue';

import { createReactiveEngine } from '@pdanpdan/virtual-scroll-core/engine-core';
import { toValue, watch } from 'vue';

import { vueReactivity } from '../reactivity';

export type UseVirtualScrollReturn<T = unknown> = VueRefs<CoreUseVirtualScrollReturn<T>>;

/**
 * Vue adapter for the framework-independent virtual scroll engine.
 *
 * The engine itself lives in `@pdanpdan/virtual-scroll-core`; this wrapper runs
 * it with Vue's reactivity and keeps it in sync with a reactive props source.
 * The returned refs and computeds are ordinary Vue values.
 *
 * @param propsInput - The configuration properties: a reactive object, a Ref or a getter.
 * @param extensions - Optional list of extensions (RTL, snapping, sticky, …).
 * @see VirtualScrollProps
 */
export function useVirtualScroll<T = unknown>(
  propsInput: MaybeRefOrGetter<VirtualScrollProps<T>>,
  extensions: VirtualScrollExtension<T>[] = [],
): UseVirtualScrollReturn<T> {
  const engine = createReactiveEngine<T>(toValue(propsInput), extensions, vueReactivity);

  /**
   * The engine owns a plain props value; Vue pushes changes in. Reading every
   * own key (plus `items.length`) tracks in-place prop and array mutations
   * without walking the dataset and without a field list to maintain.
   */
  watch(
    () => {
      const props = toValue(propsInput);
      return [
        props,
        props.items,
        props.items.length,
        Object.values(props as unknown as Record<string, unknown>),
      ] as const;
    },
    () => {
      engine.updateProps(toValue(propsInput));
    },
    { immediate: true },
  );

  return engine as unknown as UseVirtualScrollReturn<T>;
}
