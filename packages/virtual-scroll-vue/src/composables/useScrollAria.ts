import { computed } from 'vue';

/** Roles that can carry an orientation. */
const ORIENTATION_ROLES: ReadonlySet<string> = new Set([
  'grid',
  'tree',
  'listbox',
  'menu',
  'tablist',
]);

/** Props the ARIA role model reads. */
export interface ScrollAriaProps {
  role?: string | undefined;
  direction?: 'vertical' | 'horizontal' | 'both' | undefined;
  items: readonly unknown[];
  columnCount: number;
  ariaLabel?: string | undefined;
  ariaLabelledby?: string | undefined;
  itemRole?: string | undefined;
}

/** Options for {@link useScrollAria}. */
export interface UseScrollAriaOptions<T> {
  /** Component props deciding the role model. */
  props: ScrollAriaProps & { items: T[]; };
  /** `list` follows the list/grid role model; `table` is always an ARIA table/grid. */
  mode: 'list' | 'table';
}

/**
 * Shared ARIA role model for the virtual list and table components.
 *
 * @param options - Props and mode deciding the role model.
 * @param options.props - Component props deciding the role model.
 * @param options.mode - `list` follows the list/grid model; `table` is an ARIA table/grid.
 */
export function useScrollAria<T>({ props, mode }: UseScrollAriaOptions<T>) {
  const effectiveRole = computed((): string => {
    if (props.role) {
      return props.role;
    }
    if (props.direction === 'both') {
      return 'grid';
    }
    return mode === 'table'
      ? 'table'
      : 'list';
  });

  const isGrid = computed(() => effectiveRole.value === 'grid');

  const containerRole = computed(() => (props.ariaLabel || props.ariaLabelledby)
    ? 'region'
    : undefined);

  const wrapperRole = computed(() => (mode === 'table'
    ? null
    : effectiveRole.value));

  const internalItemRole = computed(() => {
    if (mode === 'table' || isGrid.value) {
      return 'row';
    }
    const role = effectiveRole.value;
    if (role === 'tree') {
      return 'treeitem';
    }
    if (role === 'listbox') {
      return 'option';
    }
    if (role === 'menu') {
      return 'menuitem';
    }
    return 'listitem';
  });

  const itemRole = computed(() => props.itemRole ?? internalItemRole.value);

  const cellRole = computed(() => {
    if (isGrid.value) {
      return 'gridcell';
    }
    return mode === 'table'
      ? 'cell'
      : null;
  });

  const wrapperAriaProps = computed(() => {
    if (mode === 'table') {
      const aria: Record<string, string | number | undefined> = {
        'aria-rowcount': props.items.length,
      };
      if (props.columnCount > 0) {
        aria[ 'aria-colcount' ] = props.columnCount;
      }
      return aria;
    }
    const aria: Record<string, string | number | undefined> = {};
    const role = effectiveRole.value;
    if (role && ORIENTATION_ROLES.has(role)) {
      aria[ 'aria-orientation' ] = props.direction === 'both'
        ? undefined
        : props.direction;
    }
    if (isGrid.value) {
      aria[ 'aria-rowcount' ] = props.items.length;
      if (props.columnCount > 0) {
        aria[ 'aria-colcount' ] = props.columnCount;
      }
    }
    return aria;
  });

  function getItemAriaProps(index: number) {
    const aria: Record<string, string | number | undefined> = {};

    if (mode === 'table' || isGrid.value) {
      aria[ 'aria-rowindex' ] = index + 1;
    } else {
      aria[ 'aria-setsize' ] = props.items.length;
      aria[ 'aria-posinset' ] = index + 1;
    }

    const role = itemRole.value;
    // v8 ignore next -- itemRole falls back to internalItemRole, which is never null
    if (role !== null) {
      aria.role = (role === 'none' || role === 'presentation')
        ? internalItemRole.value
        : role;
    }

    return aria;
  }

  function getCellAriaProps(colIndex: number) {
    const role = cellRole.value;
    if (!role) {
      return {};
    }

    const aria: Record<string, string | number | undefined> = {
      role,
    };

    // v8 ignore next -- a truthy cellRole implies grid or table mode
    if (mode === 'table' || isGrid.value) {
      aria[ 'aria-colindex' ] = colIndex + 1;
    }

    return aria;
  }

  return {
    effectiveRole,
    isGrid,
    wrapperRole,
    itemRole,
    cellRole,
    containerRole,
    wrapperAriaProps,
    getItemAriaProps,
    getCellAriaProps,
  };
}
