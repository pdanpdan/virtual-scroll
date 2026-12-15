/**
 * State model for the Virtual Scroll Configurator.
 * Every field maps 1:1 to a question in the form and to a generated
 * code fragment (component mode, composable mode, or standalone CodePen pen).
 */

export type Framework = 'vue' | 'react' | 'solid' | 'svelte' | 'angular' | 'core';
export type GenerateMode = 'component' | 'composable';
type Direction = 'vertical' | 'horizontal' | 'both';
type RendererMode = 'list' | 'table' | 'masonry';
type TableColumnMode = 'auto' | 'first' | 'custom';
export type SizeMode = 'fixed' | 'pattern' | 'function' | 'dynamic';
type ScrollbarStyle = 'auto' | 'virtual' | 'custom' | 'independent';
type DataSource = 'lorem' | 'local';
type ContainerMode = 'element' | 'window';
type AriaRole = 'auto' | 'list' | 'grid' | 'tree' | 'listbox' | 'menu';
type SnapMode = 'auto' | 'next' | 'start' | 'center' | 'end';
type KeyboardActivation = 'auto' | 'item' | 'viewport';
type SnapshotStorage = 'session' | 'local';
type AlignMode = 'auto' | 'start' | 'center' | 'end';

export interface ConfiguratorState {
  // --- Output ---
  /** Adapter the generated code targets. */
  framework: Framework;

  // --- Basics ---
  direction: Direction;
  renderer: RendererMode;
  tableColumnMode: TableColumnMode;
  tableColumnWidths: string;

  // --- Masonry (renderer 'masonry') ---
  masonryTargetColumnWidth: number;
  masonryMinColumns: number;
  masonryMaxColumns: number;
  itemCount: number;
  containerMode: ContainerMode;
  rtl: boolean;
  ariaRole: AriaRole;
  ariaLabel: string;

  // --- Data ---
  dataSource: DataSource;
  loremSentences: number;

  // --- Sizing ---
  itemSizeMode: SizeMode;
  itemSizeBase: number;
  itemSizeAlt: number;
  itemSizeMin: number;
  itemSizeMax: number;
  defaultItemSize: number;
  gap: number;
  bufferBefore: number;
  bufferAfter: number;

  // --- Grid (direction 'both') ---
  columnCount: number;
  columnWidthMode: SizeMode;
  columnWidthBase: number;
  columnWidthAlt: number;
  columnWidthMin: number;
  columnWidthMax: number;
  defaultColumnWidth: number;
  columnGap: number;

  // --- Features ---
  scrollbarStyle: ScrollbarStyle;
  snap: boolean;
  snapMode: SnapMode;
  stickyHeader: boolean;
  stickyFooter: boolean;
  stickySections: boolean;
  itemsPerSection: number;
  infiniteScroll: boolean;
  loadDistance: number;
  loadChunk: number;
  restoreOnPrepend: boolean;
  keyboardActivation: KeyboardActivation;
  infiniteFlingVelocity: number;
  infinitePreload: number;
  snapshots: boolean;
  snapshotStorage: SnapshotStorage;
  initialScroll: boolean;
  initialScrollIndex: number;
  initialScrollAlign: AlignMode;
  scrollPadding: boolean;
  scrollPaddingStart: number;
  scrollPaddingEnd: number;
  ssrRange: boolean;
  ssrStart: number;
  ssrEnd: number;
}

export const defaultState: ConfiguratorState = {
  framework: 'vue',
  direction: 'vertical',
  renderer: 'list',
  tableColumnMode: 'first',
  tableColumnWidths: '72, 96, 320, 120',
  masonryTargetColumnWidth: 240,
  masonryMinColumns: 1,
  masonryMaxColumns: 8,
  itemCount: 200,
  containerMode: 'element',
  rtl: false,
  ariaRole: 'auto',
  ariaLabel: 'Virtual scroll demo',

  dataSource: 'lorem',
  loremSentences: 1,

  itemSizeMode: 'fixed',
  itemSizeBase: 48,
  itemSizeAlt: 96,
  itemSizeMin: 32,
  itemSizeMax: 96,
  defaultItemSize: 48,
  gap: 8,
  bufferBefore: 5,
  bufferAfter: 5,

  columnCount: 20,
  columnWidthMode: 'fixed',
  columnWidthBase: 120,
  columnWidthAlt: 180,
  columnWidthMin: 80,
  columnWidthMax: 200,
  defaultColumnWidth: 120,
  columnGap: 8,

  scrollbarStyle: 'virtual',
  snap: false,
  snapMode: 'next',
  stickyHeader: false,
  stickyFooter: false,
  stickySections: false,
  itemsPerSection: 10,
  infiniteScroll: false,
  loadDistance: 300,
  loadChunk: 20,
  restoreOnPrepend: false,
  keyboardActivation: 'auto',
  infiniteFlingVelocity: 2,
  infinitePreload: 0,
  snapshots: false,
  snapshotStorage: 'session',
  initialScroll: false,
  initialScrollIndex: 100,
  initialScrollAlign: 'auto',
  scrollPadding: false,
  scrollPaddingStart: 8,
  scrollPaddingEnd: 8,
  ssrRange: false,
  ssrStart: 0,
  ssrEnd: 20,
};

/** Derived helpers used by both the form and the generators. */
export interface ConfiguratorDerived {
  isGrid: boolean;
  /** The generated code announces the roving active item. */
  usesItemModel: boolean;
  /** `keyboardActivation` exists on the list and table components, not masonry. */
  supportsKeyboardActivation: boolean;
  /** Scroll position save/restore is generated for the list and table renderers. */
  supportsSnapshots: boolean;
  hasSections: boolean;
  isIndependent: boolean;
  isList: boolean;
  isTable: boolean;
  isMasonry: boolean;
}

export function getDerived(state: ConfiguratorState): ConfiguratorDerived {
  const isGrid = state.direction === 'both' && state.renderer === 'list';
  const hasSections = state.stickySections && state.itemsPerSection > 0 && state.renderer === 'list';
  const isTable = state.renderer === 'table';
  const isMasonry = state.renderer === 'masonry';
  const isIndependent = state.scrollbarStyle === 'independent' && !isTable && !isMasonry;
  const supportsKeyboardActivation = !isMasonry && state.framework !== 'core';
  // `'auto'` selects the item model for the roles that publish an active
  // descendant on the list; a table only tracks an active row when asked to.
  const itemModelAuto = state.keyboardActivation === 'auto'
    && !isTable
    && [ 'listbox', 'menu', 'tree' ].includes(state.ariaRole);
  return {
    isGrid,
    usesItemModel: supportsKeyboardActivation && (state.keyboardActivation === 'item' || itemModelAuto),
    supportsKeyboardActivation,
    supportsSnapshots: !isMasonry,
    hasSections,
    isIndependent,
    isList: !isTable && !isMasonry,
    isTable,
    isMasonry,
  };
}

export const frameworkOptions: Array<{ value: Framework; label: string; description: string; }> = [
  { value: 'vue', label: 'Vue 3', description: 'components, composables, table and masonry' },
  { value: 'react', label: 'React', description: 'list, table, masonry, hook' },
  { value: 'solid', label: 'Solid', description: 'list, table, masonry, createVirtualScroll' },
  { value: 'svelte', label: 'Svelte', description: 'list, table, masonry, store' },
  { value: 'angular', label: 'Angular', description: 'list, table, masonry, injectVirtualScroll' },
  { value: 'core', label: 'Core / TS', description: 'vanilla TypeScript engine, no framework components' },
];

export const roleOptions: Array<{ value: AriaRole; label: string; description: string; }> = [
  { value: 'auto', label: 'Auto', description: 'list for vertical/horizontal, grid for both' },
  { value: 'list', label: 'list', description: 'item role: listitem' },
  { value: 'grid', label: 'grid', description: 'item role: row' },
  { value: 'tree', label: 'tree', description: 'item role: treeitem' },
  { value: 'listbox', label: 'listbox', description: 'item role: option' },
  { value: 'menu', label: 'menu', description: 'item role: menuitem' },
];

export const snapOptions: Array<{ value: SnapMode; label: string; description: string; }> = [
  { value: 'auto', label: 'auto', description: 'snap towards scroll direction' },
  { value: 'next', label: 'next', description: 'snap to next position in scroll direction' },
  { value: 'start', label: 'start', description: 'align first visible item to start' },
  { value: 'center', label: 'center', description: 'align intersecting item to center' },
  { value: 'end', label: 'end', description: 'align last visible item to end' },
];

export const keyboardOptions: Array<{ value: KeyboardActivation; label: string; description: string; }> = [
  { value: 'auto', label: 'auto', description: 'item model for listbox/menu/tree, viewport scrolling otherwise' },
  { value: 'item', label: 'item', description: 'track an active item, announced through aria-activedescendant' },
  { value: 'viewport', label: 'viewport', description: 'scroll only, no active item' },
];

export const snapshotStorageOptions: Array<{ value: SnapshotStorage; label: string; description: string; }> = [
  { value: 'session', label: 'session', description: 'survives a reload in the same tab' },
  { value: 'local', label: 'local', description: 'survives a browser restart' },
];

export const alignOptions: Array<{ value: AlignMode; label: string; description: string; }> = [
  { value: 'auto', label: 'auto', description: 'only scroll if not fully visible' },
  { value: 'start', label: 'start', description: 'align to start edge' },
  { value: 'center', label: 'center', description: 'align to viewport center' },
  { value: 'end', label: 'end', description: 'align to end edge' },
];
