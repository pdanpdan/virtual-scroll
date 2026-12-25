import type { VueRefs } from '../reactivity';
import type { VirtualListProps, VirtualListReturn } from '@pdanpdan/virtual-scroll-core/list';
import type { MaybeRefOrGetter } from 'vue';

import { createListEngine } from '@pdanpdan/virtual-scroll-core/list-engine';
import { toValue, watch } from 'vue';

import { vueReactivity } from '../reactivity';

/** Reactive minimal-list API returned by {@link useVirtualList}. */
export type UseVirtualListReturn<T = unknown> = VueRefs<Omit<VirtualListReturn<T>, 'updateProps'>>;

/**
 * Vue adapter for the minimal single-axis list engine.
 *
 * @param propsInput - The list configuration: a reactive object, a Ref or a getter.
 */
export function useVirtualList<T = unknown>(
  propsInput: MaybeRefOrGetter<VirtualListProps<T>>,
): UseVirtualListReturn<T> {
  const engine = createListEngine<T>(toValue(propsInput), vueReactivity);

  /**
   * Shallow-read change tracker: reads the props object, items identity,
   * items length and every own value so in-place prop and array mutations are
   * observed without walking the dataset.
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

  const rest: Partial<VirtualListReturn<T>> = { ...engine };
  delete rest.updateProps;
  return rest as unknown as UseVirtualListReturn<T>;
}
