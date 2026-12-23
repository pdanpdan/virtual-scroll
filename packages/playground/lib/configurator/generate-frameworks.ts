/* eslint-disable no-template-curly-in-string -- emitted user code contains template literals */
import type { ConfiguratorDerived, ConfiguratorState, Framework, GenerateMode } from './state';

import { sizeExpression } from './size-expression';
import { getDerived } from './state';

/** Import line and array for the extensions the current options enable. */
function extensionBlock(state: ConfiguratorState, framework: Framework, typeArgument?: string): { importLine: string; array: string; } | null {
  const derived = getDerived(state);
  const calls: string[] = [];
  const names: string[] = [];
  const add = (name: string, call: string) => {
    if (!names.includes(name)) {
      names.push(name);
    }
    calls.push(call);
  };

  if (state.rtl) {
    add('useRtlExtension', 'useRtlExtension()');
  }
  if (state.snap) {
    add('useSnappingExtension', 'useSnappingExtension()');
  }
  if (state.stickyHeader || state.stickyFooter || derived.hasSections) {
    add('useStickyExtension', 'useStickyExtension()');
  }
  if (state.infiniteScroll) {
    const options = [ 'onLoad: () => { /* fetch the next page and append it to items */ }' ];
    if (state.infiniteFlingVelocity !== 2) {
      options.push(`flingVelocity: ${ state.infiniteFlingVelocity }`);
    }
    if (state.infinitePreload > 0) {
      options.push(`preload: ${ state.infinitePreload }`);
    }
    add('useInfiniteLoadingExtension', `useInfiniteLoadingExtension({ ${ options.join(', ') } })`);
  }
  if (state.restoreOnPrepend) {
    add('usePrependRestorationExtension', 'usePrependRestorationExtension()');
  }
  if (state.snapshots) {
    add('useSnapshotsExtension', `useSnapshotsExtension({ storage: '${ state.snapshotStorage }' })`);
  }
  add('useCoordinateScalingExtension', 'useCoordinateScalingExtension()');

  const annotation = typeArgument
    ? `const extensions: VirtualScrollExtension<${ typeArgument }>[] = [`
    : 'const extensions = [';
  return {
    importLine: `import { ${ names.join(', ') } } from '@pdanpdan/virtual-scroll-${ framework }';`,
    array: [
      annotation,
      ...calls.map((call) => `  ${ call },`),
      '];',
    ].join('\n'),
  };
}

const LOREM_SOURCE = 'https://lorem-api.com/api/lorem';

/** Class names shared by every generated demo, matching the Vue output. */
const DEMO_CSS = [
  'body { margin: 0; }',
  '.vs-demo { block-size: 400px; background: #fafafa; color: #18181b; font-family: system-ui, sans-serif; }',
  '.vs-viewport { block-size: 100%; inline-size: 100%; overflow: auto; }',
  '.vs-item { display: flex; align-items: center; gap: 0.75rem; padding: 0 1rem; block-size: 100%; box-sizing: border-box; border-bottom: 1px solid #e4e4e7; overflow: hidden; }',
  '.vs-item--horizontal { flex-direction: column; justify-content: center; text-align: center; border-bottom: none; border-inline-end: 1px solid #e4e4e7; }',
  '.vs-item--active { outline: 2px solid currentColor; outline-offset: -2px; }',
  '.vs-badge { flex: none; padding: 2px 6px; border-radius: 4px; background: #e4e4e7; font-size: 0.625rem; font-weight: 700; }',
  '.vs-item-text { font-size: 0.8125rem; line-height: 1.4; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }',
  '.vs-grid-row { display: flex; block-size: 100%; }',
  '.vs-grid-cell { flex: none; overflow: hidden; display: flex; align-items: center; gap: 0.5rem; padding: 0 0.5rem; box-sizing: border-box; }',
  '.vs-section-header { display: flex; align-items: center; padding: 0 1rem; block-size: 100%; box-sizing: border-box; background: #f4f4f5; font-size: 0.6875rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; }',
  '.vs-sticky-header, .vs-sticky-footer { display: flex; align-items: center; padding: 0.5rem 1rem; background: #e4e4e7; font-size: 0.75rem; font-weight: 700; }',
  '.vs-loading { padding: 0.5rem 1rem; text-align: center; font-style: italic; opacity: 0.6; }',
  '.vs-th, .vs-td { padding: 0.375rem 0.875rem; border-bottom: 1px solid #e4e4e7; font-size: 0.8125rem; text-align: left; vertical-align: top; white-space: nowrap; }',
  '.vs-th { background: #f4f4f5; font-size: 0.6875rem; text-transform: uppercase; letter-spacing: 0.08em; opacity: 0.75; }',
  '.vs-mono { font-family: ui-monospace, monospace; }',
  '.vs-num { text-align: right; }',
  '.vs-card { position: relative; box-sizing: border-box; block-size: 100%; display: flex; flex-direction: column; gap: 0.5rem; padding: 0.625rem; border-radius: 0.5rem; border: 1px solid rgba(0, 0, 0, 0.08); box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08); overflow: hidden; }',
  '.vs-card-badge { align-self: flex-start; padding: 0.125rem 0.375rem; border-radius: 0.25rem; background: rgba(255, 255, 255, 0.55); font-family: ui-monospace, monospace; font-size: 0.625rem; font-weight: 800; }',
  '.vs-card-text { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; font-size: 0.75rem; line-height: 1.4; }',
  '.vs-card-meta { margin-block-start: auto; font-family: ui-monospace, monospace; font-size: 0.625rem; opacity: 0.75; }',
].join('\n');

/**
 * Data model plus the `createItems` loader every framework output shares.
 * The shape and class names match the Vue output, so a reader can move between
 * framework tabs without re-learning the demo.
 */
function dataSourceLines(state: ConfiguratorState): string[] {
  const lines = [
    'type Item = { id: number; text: string };',
    '',
    `const ITEM_COUNT = ${ Math.max(1, state.itemCount) };`,
    '',
  ];
  if (state.dataSource === 'lorem') {
    lines.push(
      '// Placeholder text fetched from https://lorem-api.com',
      `const LOREM_API = '${ LOREM_SOURCE }';`,
      `const LOREM_SENTENCES = ${ state.loremSentences };`,
      '',
      'async function createItems(start: number, count: number): Promise<Item[]> {',
      '  const paragraphs = Math.min(500, Math.ceil((count * LOREM_SENTENCES) / 2));',
      '  const response = await fetch(`${ LOREM_API }?paragraphs=${ paragraphs }`);',
      "  const text = (await response.text()).trim().replace(/\\n/g, ' ');",
      "  const sentences = text.split('. ').map((sentence) => sentence.replace(/\\.$/, '')).filter(Boolean);",
      '  if (sentences.length === 0) {',
      '    return Array.from({ length: count }, (_, i) => ({ id: start + i, text: `Item ${ start + i }` }));',
      '  }',
      '  return Array.from({ length: count }, (_, i) => {',
      '    const at = (i * LOREM_SENTENCES) % sentences.length;',
      '    const end = at + LOREM_SENTENCES;',
      '    const parts = end <= sentences.length ? sentences.slice(at, end) : [ ...sentences.slice(at), ...sentences.slice(0, end - sentences.length) ];',
      "    return { id: start + i, text: `${ parts.join('. ') }.` };",
      '  });',
      '}',
    );
  } else {
    lines.push(
      'function createItems(start: number, count: number): Promise<Item[]> {',
      '  return Promise.resolve(Array.from({ length: count }, (_, i) => ({ id: start + i, text: `Item ${ start + i }` })));',
      '}',
    );
  }
  return lines;
}

/** Sticky section indices for every framework, independent of the loaded pages. */
function staticSectionsBlock(state: ConfiguratorState): string | null {
  const derived = getDerived(state);
  if (!derived.hasSections) {
    return null;
  }
  const perSection = Math.max(1, state.itemsPerSection);
  return `const stickyIndices = Array.from({ length: Math.ceil(ITEM_COUNT / ${ perSection }) }, (_, i) => i * ${ perSection });`;
}

function indentedData(state: ConfiguratorState, pad: string): string[] {
  return dataSourceLines(state).map((line) => (line
    ? pad + line
    : line));
}

function indentedCss(pad: string): string[] {
  return [
    `${ pad }const demoCss = \``,
    ...DEMO_CSS.split('\n').map((line) => `${ pad }${ line }`),
    `${ pad }\`;`,
  ];
}

function quote(value: string): string {
  return `'${ value.replaceAll('\\', '\\\\').replaceAll('\'', '\\\'') }'`;
}

/**
 * Props shared by every list output. `component` keeps the props that only the
 * rendered component owns (scrollbar, sticky slots, keyboard activation); the
 * hook/store output leaves those to the template it asks the user to write.
 */
function configLines(state: ConfiguratorState, component = true): string[] {
  const derived = getDerived(state);
  const size = sizeExpression(state.itemSizeMode, state.itemSizeBase, state.itemSizeAlt, state.itemSizeMin, state.itemSizeMax, true, true);
  const columnWidth = sizeExpression(state.columnWidthMode, state.columnWidthBase, state.columnWidthAlt, state.columnWidthMin, state.columnWidthMax, false, true);
  const lines = [
    'items,',
    `itemSize: ${ size },`,
    `direction: '${ state.direction }',`,
    `bufferBefore: ${ state.bufferBefore },`,
    `bufferAfter: ${ state.bufferAfter },`,
    `gap: ${ state.gap },`,
    `columnGap: ${ state.columnGap },`,
  ];
  if (state.direction === 'both') {
    lines.push(`columnCount: ${ state.columnCount },`, `columnWidth: ${ columnWidth },`);
    if (state.columnWidthMode === 'dynamic') {
      lines.push(`defaultColumnWidth: ${ state.defaultColumnWidth },`);
    }
  }
  if (state.itemSizeMode === 'dynamic') {
    lines.push(`defaultItemSize: ${ state.defaultItemSize },`);
  }
  if (component && (state.scrollbarStyle === 'virtual' || state.scrollbarStyle === 'custom')) {
    lines.push('virtualScrollbar: true,');
  }
  if (state.snap) {
    lines.push(`snap: '${ state.snapMode }',`);
  }
  if (component && state.stickyHeader) {
    lines.push('stickyHeader: true,');
  }
  if (component && state.stickyFooter) {
    lines.push('stickyFooter: true,');
  }
  if (derived.hasSections) {
    lines.push('stickyIndices,');
  }
  if (state.infiniteScroll) {
    lines.push(`loadDistance: ${ state.loadDistance },`);
    if (component) {
      lines.push('loading,');
    }
  }
  if (state.restoreOnPrepend) {
    lines.push('restoreScrollOnPrepend: true,');
  }
  if (state.initialScroll) {
    lines.push(`initialScrollIndex: ${ state.initialScrollIndex },`, `initialScrollAlign: '${ state.initialScrollAlign }',`);
  }
  if (state.scrollPadding) {
    lines.push(`scrollPaddingStart: ${ state.scrollPaddingStart },`, `scrollPaddingEnd: ${ state.scrollPaddingEnd },`);
  }
  if (state.ssrRange) {
    lines.push(`ssrRange: { start: ${ state.ssrStart }, end: ${ state.ssrEnd } },`);
  }
  if (state.ariaRole !== 'auto') {
    lines.push(`role: '${ state.ariaRole }',`);
  }
  if (component && derived.supportsKeyboardActivation && state.keyboardActivation !== 'auto') {
    lines.push(`keyboardActivation: '${ state.keyboardActivation }',`);
  }
  lines.push(`ariaLabel: ${ quote(state.ariaLabel || 'Virtual scroll demo') },`);
  return lines;
}

function indented(lines: string[], spaces: number): string {
  const pad = ' '.repeat(spaces);
  return lines.map((line) => `${ pad }${ line }`).join('\n');
}

function jsxItemLines(state: ConfiguratorState, derived: ConfiguratorDerived, interactive = true): string[] {
  const horizontal = state.direction === 'horizontal'
    ? ' vs-item--horizontal'
    : '';
  if (derived.isGrid) {
    const rowClass = derived.usesItemModel && interactive
      ? '{`vs-grid-row${slot.isActive ? \' vs-item--active\' : \'\'}`}'
      : '"vs-grid-row"';
    return [
      '<div className={%s}>'.replace('%s', rowClass),
      '  {Array.from({ length: slot.columnRange.end - slot.columnRange.start }, (_, i) => slot.columnRange.start + i).map((col) => (',
      '    <div',
      '      key={col}',
      '      className="vs-grid-cell"',
      '      style={{ inlineSize: `${slot.getColumnWidth(col)}px`, marginInlineStart: col > 0 ? `${slot.columnGap}px` : 0 }}',
      '    >',
      '      <span className="vs-badge">#{slot.index},{col}</span>',
      '      <span className="vs-item-text">{item?.text}</span>',
      '    </div>',
      '  ))}',
      '</div>',
    ];
  }
  const className = derived.usesItemModel && interactive
    ? `{` + `\`vs-item${ horizontal }\${slot.isActive ? ' vs-item--active' : ''}\`` + `}`
    : `"vs-item${ horizontal }"`;
  const activation = derived.usesItemModel && interactive
    ? [
      '  role="button"',
      '  tabIndex={0}',
      '  onClick={() => setSelected(slot.index)}',
      '  onKeyDown={(event) => { if (event.key === \'Enter\' || event.key === \' \') setSelected(slot.index); }}',
    ]
    : [];
  return [
    '<div',
    `  className=${ className }`,
    ...activation,
    '>',
    '  <span className="vs-badge">#{slot.index}</span>',
    '  <span className="vs-item-text">{item?.text}</span>',
    '</div>',
  ];
}

function reactComponent(state: ConfiguratorState): string {
  const derived = getDerived(state);
  const extensions = extensionBlock(state, 'react', 'Item');
  return [
    "import { VirtualScroll } from '@pdanpdan/virtual-scroll-react';",
    "import type { VirtualScrollComponentProps, VirtualScrollExtension } from '@pdanpdan/virtual-scroll-react';",
    "import { useEffect, useState } from 'react';",
    ...(extensions
      ? [ extensions.importLine ]
      : []),
    '',
    ...dataSourceLines(state),
    '',
    ...indentedCss(''),
    '',
    'export function Demo() {',
    '  const [items, setItems] = useState<Item[]>([]);',
    ...(derived.usesItemModel
      ? [ '  const [selected, setSelected] = useState<number | null>(null);' ]
      : []),
    ...(state.infiniteScroll
      ? [
        '  // Set this while a page is in flight; the engine suppresses load events.',
        '  const loading = false;',
      ]
      : []),
    ...(extensions
      ? [ '', extensions.array ]
      : []),
    '',
    '  useEffect(() => {',
    '    let cancelled = false;',
    '    createItems(0, ITEM_COUNT).then((next) => {',
    '      if (!cancelled) setItems(next);',
    '    });',
    '    return () => { cancelled = true; };',
    '  }, []);',
    '',
    '  const config: Omit<VirtualScrollComponentProps<Item>, \'renderItem\'> = {',
    indented(configLines(state), 4),
    '  };',
    '',
    '  return (',
    '    <div className="vs-demo">',
    '      <style>{demoCss}</style>',
    '      <VirtualScroll\n        className="vs-viewport"\n        {...config}',
    ...(state.rtl
      ? [ '        style={{ direction: \'rtl\' }}' ]
      : []),
    ...(extensions
      ? [ '        extensions={extensions}' ]
      : []),
    ...(derived.usesItemModel
      ? [ '        onItemActivate={(index) => setSelected(index)}' ]
      : []),
    ...(state.stickyHeader
      ? [ '        header={<div className="vs-sticky-header">Sticky header</div>}' ]
      : []),
    ...(state.stickyFooter
      ? [ '        footer={<div className="vs-sticky-footer">Sticky footer</div>}' ]
      : []),
    ...(state.infiniteScroll
      ? [ '        loadingContent={<div className="vs-loading">Loading…</div>}' ]
      : []),
    '        renderItem={(item, slot) => (',
    indented(jsxItemLines(state, derived), 10),
    '        )}',
    '      />',
    '    </div>',
    '  );',
    '}',
    '',
    ...(derived.usesItemModel
      ? [ '// `selected` is set by the generated item handlers and your own row actions.' ]
      : []),
  ].join('\n');
}

function reactHook(state: ConfiguratorState): string {
  const derived = getDerived(state);
  const extensions = extensionBlock(state, 'react', 'Item');
  return [
    "import { useVirtualScroll } from '@pdanpdan/virtual-scroll-react';",
    "import { calculateItemStyle, getPaddingX, getPaddingY } from '@pdanpdan/virtual-scroll-react';",
    "import type { RenderedItem, VirtualScrollProps, VirtualScrollExtension } from '@pdanpdan/virtual-scroll-react';",
    "import { useEffect, useState } from 'react';",
    ...(extensions
      ? [ extensions.importLine ]
      : []),
    '',
    ...dataSourceLines(state),
    ...(staticSectionsBlock(state)
      ? [
        '',
        staticSectionsBlock(state)!,
      ]
      : []),
    '',
    ...indentedCss(''),
    '',
    'export function Demo() {',
    '  const [items, setItems] = useState<Item[]>([]);',
    '  const [host, setHost] = useState<HTMLDivElement | null>(null);',
    ...(state.infiniteScroll
      ? [
        '  // Set this while a page is in flight; the engine suppresses load events.',
        '  const loading = false;',
      ]
      : []),
    ...(extensions
      ? [ '', extensions.array ]
      : []),
    '',
    '  useEffect(() => {',
    '    let cancelled = false;',
    '    createItems(0, ITEM_COUNT).then((next) => {',
    '      if (!cancelled) setItems(next);',
    '    });',
    '    return () => { cancelled = true; };',
    '  }, []);',
    '',
    '  const config: VirtualScrollProps<Item> = {',
    indented(configLines(state, false), 4),
    '    container: host ?? undefined,',
    '    hostRef: host ?? undefined,',
    '  };',
    `  const vs = useVirtualScroll(config${ extensions
      ? ', extensions'
      : '' });`,
    '',
    '  function getItemStyle(item: RenderedItem<Item>) {',
    '    return calculateItemStyle({',
    "      containerTag: 'div',",
    "      direction: config.direction ?? 'vertical',",
    '      isHydrated: vs.isHydrated,',
    '      item,',
    '      itemSize: config.itemSize,',
    '      paddingStartX: getPaddingX(config.scrollPaddingStart, config.direction) + getPaddingX(config.stickyStart, config.direction),',
    '      paddingStartY: getPaddingY(config.scrollPaddingStart, config.direction) + getPaddingY(config.stickyStart, config.direction),',
    '      isRtl: vs.isRtl,',
    '    });',
    '  }',
    '',
    '  return (',
    '    <div className="vs-demo">',
    '      <style>{demoCss}</style>',
    '      <div',
    '        ref={setHost}',
    '        className="vs-viewport"',
    '        tabIndex={0}',
    `        role="${ derived.isGrid
      ? 'grid'
      : 'list' }"`,
    '      >',
    '        <div',
    '          style={{',
    '            position: \'relative\',',
    '            inlineSize: \'100%\',',
    '            blockSize: `${vs.renderedVirtualHeight}px`,',
    '          }}',
    '        >',
    '          {vs.renderedItems.map((rendered) => (',
    '            <div',
    '              key={rendered.index}',
    '              data-index={rendered.index}',
    '              style={{ ...getItemStyle(rendered), inlineSize: \'100%\' }}',
    '            >',
    indented(jsxItemLines(state, derived, false).join('\n').replaceAll('item?.text', 'rendered.item?.text').replaceAll('slot.index', 'rendered.index').split('\n'), 14),
    '            </div>',
    '          ))}',
    '        </div>',
    '      </div>',
    '    </div>',
    '  );',
    '}',
  ].join('\n');
}

function solidComponent(state: ConfiguratorState): string {
  const derived = getDerived(state);
  const extensions = extensionBlock(state, 'solid', 'Item');
  return [
    "import { VirtualScroll } from '@pdanpdan/virtual-scroll-solid';",
    "import type { VirtualScrollComponentProps, VirtualScrollExtension } from '@pdanpdan/virtual-scroll-solid';",
    "import { createSignal, onSettled } from 'solid-js';",
    ...(extensions
      ? [ extensions.importLine ]
      : []),
    '',
    ...dataSourceLines(state),
    '',
    ...indentedCss(''),
    '',
    'export function Demo() {',
    '  const [items, setItems] = createSignal<Item[]>([]);',
    ...(derived.usesItemModel
      ? [ '  const [selected, setSelected] = createSignal<number | null>(null);' ]
      : []),
    ...(state.infiniteScroll
      ? [
        '  // Set this while a page is in flight; the engine suppresses load events.',
        '  const loading = false;',
      ]
      : []),
    ...(extensions
      ? [ '', extensions.array ]
      : []),
    '',
    '  onSettled(() => {',
    '    createItems(0, ITEM_COUNT).then((next) => setItems(next));',
    '  });',
    '',
    '  const config: Omit<VirtualScrollComponentProps<Item>, \'items\' | \'renderItem\'> = {',
    indented(configLines(state).filter((line) => line !== 'items,'), 4),
    '  };',
    '',
    '  return (',
    '    <div className="vs-demo">',
    '      <style>{demoCss}</style>',
    '      <VirtualScroll',
    '        class="vs-viewport"',
    '        items={items()}',
    '        {...config}',
    ...(state.rtl
      ? [ '        style={{ direction: \'rtl\' }}' ]
      : []),
    ...(extensions
      ? [ '        extensions={extensions}' ]
      : []),
    ...(derived.usesItemModel
      ? [ '        onItemActivate={(index) => setSelected(index)}' ]
      : []),
    ...(state.stickyHeader
      ? [ '        header={<div class="vs-sticky-header">Sticky header</div>}' ]
      : []),
    ...(state.stickyFooter
      ? [ '        footer={<div class="vs-sticky-footer">Sticky footer</div>}' ]
      : []),
    ...(state.infiniteScroll
      ? [ '        loadingContent={<div class="vs-loading">Loading…</div>}' ]
      : []),
    '        renderItem={(item, slot) => (',
    indented(jsxItemLines(state, derived).map((line) => line.replaceAll('className=', 'class=')).join('\n').split('\n'), 10),
    '        )}',
    '      />',
    '    </div>',
    '  );',
    '}',
  ].join('\n');
}

function solidHook(state: ConfiguratorState): string {
  const derived = getDerived(state);
  const extensions = extensionBlock(state, 'solid', 'Item');
  return [
    "import { createVirtualScroll } from '@pdanpdan/virtual-scroll-solid';",
    "import { calculateItemStyle, getPaddingX, getPaddingY } from '@pdanpdan/virtual-scroll-solid';",
    "import type { RenderedItem, VirtualScrollExtension, VirtualScrollProps } from '@pdanpdan/virtual-scroll-solid';",
    "import { createSignal, For, onSettled } from 'solid-js';",
    ...(extensions
      ? [ extensions.importLine ]
      : []),
    '',
    ...dataSourceLines(state),
    ...(staticSectionsBlock(state)
      ? [
        '',
        staticSectionsBlock(state)!,
      ]
      : []),
    '',
    ...indentedCss(''),
    '',
    'export function Demo() {',
    '  const [items, setItems] = createSignal<Item[]>([]);',
    '  const [host, setHost] = createSignal<HTMLDivElement>();',
    ...(state.infiniteScroll
      ? [
        '  // Set this while a page is in flight; the engine suppresses load events.',
        '  const loading = false;',
      ]
      : []),
    ...(extensions
      ? [ '', extensions.array ]
      : []),
    '',
    '  onSettled(() => {',
    '    createItems(0, ITEM_COUNT).then((next) => setItems(next));',
    '  });',
    '',
    '  function toCss(style: Record<string, string | number | undefined>) {',
    '    return Object.entries(style)',
    '      .filter(([ , value ]) => value !== undefined)',
    '      .map(([ key, value ]) => `${ key.replace(/[A-Z]/g, (letter) => `-${ letter.toLowerCase() }`) }: ${ value }`)',
    "      .join('; ');",
    '  }',
    '',
    '  const config = (): VirtualScrollProps<Item> => ({',
    indented(configLines(state, false).filter((line) => line !== 'items,'), 4),
    '    items: items(),',
    '    container: host(),',
    '    hostRef: host(),',
    '  });',
    `  const vs = createVirtualScroll(config${ extensions
      ? ', extensions'
      : '' });`,
    '',
    '  function getItemStyle(item: RenderedItem<Item>) {',
    '    const snapshot = vs.snapshot();',
    '    return calculateItemStyle({',
    "      containerTag: 'div',",
    "      direction: config().direction ?? 'vertical',",
    '      isHydrated: snapshot.isHydrated,',
    '      item,',
    '      itemSize: config().itemSize,',
    '      paddingStartX: getPaddingX(config().scrollPaddingStart, config().direction) + getPaddingX(config().stickyStart, config().direction),',
    '      paddingStartY: getPaddingY(config().scrollPaddingStart, config().direction) + getPaddingY(config().stickyStart, config().direction),',
    '      isRtl: snapshot.isRtl,',
    '    });',
    '  }',
    '',
    '  return (',
    '    <div className="vs-demo">',
    '      <style>{demoCss}</style>',
    '      <div',
    '        ref={setHost}',
    '        class="vs-viewport"',
    '        tabindex="0"',
    `        role="${ derived.isGrid
      ? 'grid'
      : 'list' }"`,
    '      >',
    '        <div',
    '          style={toCss({',
    '            position: \'relative\',',
    '            inlineSize: \'100%\',',
    '            blockSize: `${vs.snapshot().renderedVirtualHeight}px`,',
    '          })}',
    '        >',
    '          <For each={vs.snapshot().renderedItems}>',
    '            {(rendered) => (',
    '              <div',
    '                data-index={rendered.index}',
    '                style={toCss({ ...getItemStyle(rendered), inlineSize: \'100%\' })}',
    '              >',
    indented(jsxItemLines(state, derived, false).map((line) => line.replaceAll('className=', 'class=')).join('\n').replaceAll('item?.text', 'rendered.item?.text').replaceAll('slot.index', 'rendered.index').split('\n'), 16),
    '              </div>',
    '            )}',
    '          </For>',
    '        </div>',
    '      </div>',
    '    </div>',
    '  );',
    '}',
  ].join('\n');
}

function svelteItemMarkup(state: ConfiguratorState, derived: ConfiguratorDerived): string[] {
  const horizontal = state.direction === 'horizontal'
    ? ' vs-item--horizontal'
    : '';
  if (derived.isGrid) {
    return [
      '<div class="vs-grid-row{isActive ? \' vs-item--active\' : \'\'}">',
      '  {#each Array.from({ length: columnRange.end - columnRange.start }, (_, i) => columnRange.start + i) as col (col)}',
      '    <div class="vs-grid-cell" style="inline-size: {getColumnWidth(col)}px; margin-inline-start: {col > 0 ? columnGap : 0}px">',
      '      <span class="vs-badge">#{index},{col}</span>',
      '      <span class="vs-item-text">{item.item?.text}</span>',
      '    </div>',
      '  {/each}',
      '</div>',
    ];
  }
  return [
    `<div class="vs-item${ horizontal }{isActive ? ' vs-item--active' : ''}">`,
    '  <span class="vs-badge">#{index}</span>',
    '  <span class="vs-item-text">{item.item?.text}</span>',
    '</div>',
  ];
}

function svelteStoreItemMarkup(state: ConfiguratorState, derived: ConfiguratorDerived): string[] {
  const horizontal = state.direction === 'horizontal'
    ? ' vs-item--horizontal'
    : '';
  if (derived.isGrid) {
    return [
      '<div class="vs-grid-row">',
      '  {#each Array.from({ length: $scroll.columnRange.end - $scroll.columnRange.start }, (_, i) => $scroll.columnRange.start + i) as col (col)}',
      '    <div class="vs-grid-cell" style="inline-size: {scroll.engine.getColumnWidth(col)}px; margin-inline-start: {col > 0 ? config().columnGap ?? 0 : 0}px">',
      '      <span class="vs-badge">#{item.index},{col}</span>',
      '      <span class="vs-item-text">{item.item?.text}</span>',
      '    </div>',
      '  {/each}',
      '</div>',
    ];
  }
  return [
    `<div class="vs-item${ horizontal }">`,
    '  <span class="vs-badge">#{item.index}</span>',
    '  <span class="vs-item-text">{item.item?.text}</span>',
    '</div>',
  ];
}

function svelteComponent(state: ConfiguratorState): string {
  const derived = getDerived(state);
  const extensions = extensionBlock(state, 'svelte', 'Item');
  return [
    '<script lang="ts">',
    "  import { VirtualScroll } from '@pdanpdan/virtual-scroll-svelte';",
    "  import type { VirtualScrollComponentProps, VirtualScrollExtension } from '@pdanpdan/virtual-scroll-svelte';",
    "  import { onMount } from 'svelte';",
    ...(extensions
      ? [ `  ${ extensions.importLine }` ]
      : []),
    '',
    ...indentedData(state, '  '),
    ...(staticSectionsBlock(state)
      ? [ '', `  ${ staticSectionsBlock(state) }` ]
      : []),
    ...(extensions
      ? [ '', `  ${ extensions.array.split('\n').join('\n  ') }` ]
      : []),
    ...(derived.usesItemModel
      ? [ '', '  let selected = $state<number | null>(null);' ]
      : []),
    ...(state.infiniteScroll
      ? [ '', '  // Set this while a page is in flight; the engine suppresses load events.', '  let loading = $state(false);' ]
      : []),
    '',
    '  let items = $state<Item[]>([]);',
    '',
    '  onMount(async () => {',
    '    items = await createItems(0, ITEM_COUNT);',
    '  });',
    '',
    ...indentedCss('  '),
    '',
    '  const config = $derived({',
    ...configLines(state).map((line) => `    ${ line }`),
    '  } as VirtualScrollComponentProps<Item>);',
    '</script>',
    '',
    `<div class="vs-demo"${ state.rtl ? ' dir="rtl"' : '' }>`,
    `  <VirtualScroll className="vs-viewport" props={config}${ extensions
      ? ' {extensions}'
      : '' }${ derived.usesItemModel
      ? ' onItemActivate={(index) => (selected = index)}'
      : '' }>`,
    ...(state.stickyHeader
      ? [ '    {#snippet header()}', '      <div class="vs-sticky-header">Sticky header</div>', '    {/snippet}' ]
      : []),
    ...(state.stickyFooter
      ? [ '    {#snippet footer()}', '      <div class="vs-sticky-footer">Sticky footer</div>', '    {/snippet}' ]
      : []),
    ...(state.infiniteScroll
      ? [ '    {#snippet loading()}', '      <div class="vs-loading">Loading…</div>', '    {/snippet}' ]
      : []),
    '    {#snippet item({ item, index, isActive, columnRange, getColumnWidth, columnGap })}',
    ...svelteItemMarkup(state, derived).map((line) => `      ${ line }`),
    '    {/snippet}',
    '  </VirtualScroll>',
    '</div>',
    '',
    '<svelte:head>',
    '  <style>{demoCss}</style>',
    '</svelte:head>',
  ].join('\n');
}

function svelteStore(state: ConfiguratorState): string {
  const derived = getDerived(state);
  const extensions = extensionBlock(state, 'svelte', 'Item');
  return [
    '<script lang="ts">',
    "  import { calculateItemStyle, createVirtualScrollStore, getPaddingX, getPaddingY } from '@pdanpdan/virtual-scroll-svelte';",
    "  import type { RenderedItem, VirtualScrollExtension, VirtualScrollProps } from '@pdanpdan/virtual-scroll-svelte';",
    "  import { onMount } from 'svelte';",
    ...(extensions
      ? [ `  ${ extensions.importLine }` ]
      : []),
    '',
    ...indentedData(state, '  '),
    ...(staticSectionsBlock(state)
      ? [ '', `  ${ staticSectionsBlock(state) }` ]
      : []),
    ...(extensions
      ? [ '', `  ${ extensions.array.split('\n').join('\n  ') }` ]
      : []),
    ...(state.infiniteScroll
      ? [ '', '  // Set this while a page is in flight; the engine suppresses load events.', '  let loading = $state(false);' ]
      : []),
    '',
    '  let items = $state<Item[]>([]);',
    '  let host = $state<HTMLDivElement>();',
    '',
    '  onMount(async () => {',
    '    items = await createItems(0, ITEM_COUNT);',
    '  });',
    '',
    '  const config = (): VirtualScrollProps<Item> => ({',
    ...configLines(state, false).filter((line) => line !== 'items,').map((line) => `    ${ line }`),
    '    items,',
    '    container: host,',
    '    hostRef: host,',
    '  });',
    '  const scroll = createVirtualScrollStore<Item>({',
    '    props: config,',
    ...(extensions
      ? [ '    extensions,' ]
      : []),
    '  });',
    '  // The host element is assigned after mount; push it into the engine.',
    '  $effect.pre(() => scroll.setProps(config()));',
    '  onMount(() => {',
    '    scroll.mount();',
    '    return () => scroll.destroy();',
    '  });',
    '',
    '  function getItemStyle(item: RenderedItem<Item>) {',
    '    return calculateItemStyle({',
    "      containerTag: 'div',",
    "      direction: config().direction ?? 'vertical',",
    '      isHydrated: $scroll.isHydrated,',
    '      item,',
    '      itemSize: config().itemSize,',
    '      paddingStartX: getPaddingX(config().scrollPaddingStart, config().direction) + getPaddingX(config().stickyStart, config().direction),',
    '      paddingStartY: getPaddingY(config().scrollPaddingStart, config().direction) + getPaddingY(config().stickyStart, config().direction),',
    '      isRtl: $scroll.isRtl,',
    '    });',
    '  }',
    '',
    '  function getItemStyleString(item: RenderedItem<Item>) {',
    "    return Object.entries(getItemStyle(item)).map(([key, value]) => `${key}: ${value}`).join('; ');",
    '  }',
    '',
    ...indentedCss('  '),
    '</script>',
    '',
    '<div class="vs-demo">',
    '  <!-- svelte-ignore a11y_no_noninteractive_tabindex -- the scrollport must be focusable for keyboard scrolling -->',
    '  <div bind:this={host} class="vs-viewport" tabindex="0" role="%s">'.replace('%s', derived.isGrid ? 'grid' : 'list'),
    '    <div style="position: relative; inline-size: 100%; block-size: {$scroll.renderedVirtualHeight}px">',
    '      {#each $scroll.renderedItems as item (item.index)}',
    '        <div data-index={item.index} style="{getItemStyleString(item)}; inline-size: 100%">',
    ...svelteStoreItemMarkup(state, derived).map((line) => `          ${ line }`),
    '        </div>',
    '      {/each}',
    '    </div>',
    '  </div>',
    '</div>',
    '',
    '<svelte:head>',
    '  <style>{demoCss}</style>',
    '</svelte:head>',
  ].join('\n');
}

function angularItemMarkup(state: ConfiguratorState, derived: ConfiguratorDerived): string[] {
  const horizontal = state.direction === 'horizontal'
    ? ' vs-item--horizontal'
    : '';
  if (derived.isGrid) {
    return [
      '        <ng-template #item let-item let-index="index" let-isActive="isActive" let-columnRange="columnRange" let-getColumnWidth="getColumnWidth" let-columnGap="columnGap">',
      '          <div class="vs-grid-row" [class.vs-item--active]="isActive">',
      '            @for (col of columnIndexes(columnRange); track col) {',
      '              <div class="vs-grid-cell" [style.inline-size.px]="getColumnWidth(col)" [style.margin-inline-start.px]="col > 0 ? columnGap : 0">',
      '                <span class="vs-badge">#{{ index }},{{ col }}</span>',
      '                <span class="vs-item-text">{{ item?.text }}</span>',
      '              </div>',
      '            }',
      '          </div>',
      '        </ng-template>',
    ];
  }
  return [
    '        <ng-template #item let-item let-index="index" let-isActive="isActive">',
    `          <div class="vs-item${ horizontal }" [class.vs-item--active]="isActive">`,
    '            <span class="vs-badge">#{{ index }}</span>',
    '            <span class="vs-item-text">{{ item?.text }}</span>',
    '          </div>',
    '        </ng-template>',
  ];
}

function angularComponent(state: ConfiguratorState): string {
  const derived = getDerived(state);
  const extensions = extensionBlock(state, 'angular', 'Item');
  return [
    "import { Component, signal } from '@angular/core';",
    "import { VirtualScrollComponent, type VirtualScrollComponentProps, type VirtualScrollExtension } from '@pdanpdan/virtual-scroll-angular';",
    ...(extensions
      ? [ extensions.importLine ]
      : []),
    '',
    ...dataSourceLines(state),
    ...(staticSectionsBlock(state)
      ? [
        '',
        staticSectionsBlock(state)!,
      ]
      : []),
    ...(extensions
      ? [ '', extensions.array ]
      : []),
    '',
    '@Component({',
    "  selector: 'app-demo',",
    '  standalone: true,',
    '  imports: [VirtualScrollComponent],',
    '  template: `',
    '    <div class="vs-demo"%s>'.replace('%s', state.rtl ? ' dir="rtl"' : ''),
    `      <virtual-scroll class="vs-viewport" [props]="config()"${ extensions
      ? ' [extensions]="extensionList"'
      : '' }${ derived.usesItemModel
      ? ' (itemActivate)="selected.set($event.index)"'
      : '' }>`,
    ...(state.stickyHeader
      ? [ '        <ng-template #header><div class="vs-sticky-header">Sticky header</div></ng-template>' ]
      : []),
    ...(state.stickyFooter
      ? [ '        <ng-template #footer><div class="vs-sticky-footer">Sticky footer</div></ng-template>' ]
      : []),
    ...(state.infiniteScroll
      ? [ '        <ng-template #loading><div class="vs-loading">Loading…</div></ng-template>' ]
      : []),
    ...angularItemMarkup(state, derived),
    '      </virtual-scroll>',
    '    </div>',
    '  `,',
    '  styles: [\`',
    ...DEMO_CSS.split('\n').map((line) => `    ${ line }`),
    '  \`],',
    '})',
    'export class DemoComponent {',
    '  readonly items = signal<Item[]>([]);',
    ...(derived.usesItemModel
      ? [ '  readonly selected = signal<number | null>(null);' ]
      : []),
    ...(state.infiniteScroll
      ? [
        '  // Set this while a page is in flight; the engine suppresses load events.',
        '  readonly loading = false;',
      ]
      : []),
    ...(extensions
      ? [ '', '  readonly extensionList = extensions;' ]
      : []),
    '',
    '  readonly config = (): VirtualScrollComponentProps<Item> => ({',
    ...configLines(state).filter((line) => line !== 'items,').map((line) => `    ${ line }`),
    '    items: this.items(),',
    '  });',
    '',
    '  constructor() {',
    '    createItems(0, ITEM_COUNT).then((items) => this.items.set(items));',
    '  }',
    ...(derived.isGrid
      ? [
        '',
        '  columnIndexes(range: { start: number; end: number }) {',
        '    return Array.from({ length: range.end - range.start }, (_, i) => range.start + i);',
        '  }',
      ]
      : []),
    '}',
  ].join('\n');
}

function angularService(state: ConfiguratorState): string {
  const derived = getDerived(state);
  const extensions = extensionBlock(state, 'angular', 'Item');
  return [
    "import { Component, effect, ElementRef, signal, viewChild } from '@angular/core';",
    "import { calculateItemStyle, getPaddingX, getPaddingY, injectVirtualScroll } from '@pdanpdan/virtual-scroll-angular';",
    "import type { RenderedItem, VirtualScrollExtension, VirtualScrollProps } from '@pdanpdan/virtual-scroll-angular';",
    ...(extensions
      ? [ extensions.importLine ]
      : []),
    '',
    ...dataSourceLines(state),
    ...(staticSectionsBlock(state)
      ? [
        '',
        staticSectionsBlock(state)!,
      ]
      : []),
    ...(extensions
      ? [ '', extensions.array ]
      : []),
    '',
    '@Component({',
    "  selector: 'app-demo',",
    '  standalone: true,',
    '  template: `',
    '    <div class="vs-demo">',
    '      <div #host class="vs-viewport" tabindex="0" [attr.role]="\'%s\'">'.replace('%s', derived.isGrid ? 'grid' : 'list'),
    '        <div [style.position]="\'relative\'" [style.block-size.px]="scroll.snapshot().renderedVirtualHeight">',
    '          @for (item of scroll.snapshot().renderedItems; track item.index) {',
    '            <div [attr.data-index]="item.index" [attr.style]="getItemStyleText(item)">',
    `              <div class="vs-item${ state.direction === 'horizontal'
      ? ' vs-item--horizontal'
      : '' }" [class.vs-item--active]="item.index === scroll.snapshot().activeIndex">`,
    '                <span class="vs-badge">#{{ item.index }}</span>',
    '                <span class="vs-item-text">{{ item.item?.text }}</span>',
    '              </div>',
    '            </div>',
    '          }',
    '        </div>',
    '      </div>',
    '    </div>',
    '  `,',
    '  styles: [\`',
    ...DEMO_CSS.split('\n').map((line) => `    ${ line }`),
    '  \`],',
    '})',
    'export class DemoComponent {',
    '  readonly demoCss = \'\';',
    "  readonly host = viewChild<ElementRef<HTMLDivElement>>('host');",
    '  readonly items = signal<Item[]>([]);',
    ...(state.infiniteScroll
      ? [
        '  // Set this while a page is in flight; the engine suppresses load events.',
        '  readonly loading = false;',
      ]
      : []),
    '',
    '  readonly config = (): VirtualScrollProps<Item> => ({',
    ...configLines(state, false).filter((line) => line !== 'items,').map((line) => `    ${ line }`),
    '    items: this.items(),',
    '    container: this.host()?.nativeElement,',
    '    hostRef: this.host()?.nativeElement,',
    '  });',
    '  readonly scroll = injectVirtualScroll<Item>({',
    '    props: this.config,',
    ...(extensions
      ? [ '    extensions,' ]
      : []),
    '  });',
    '',
    '  constructor() {',
    '    createItems(0, ITEM_COUNT).then((items) => this.items.set(items));',
    '    // The host exists after the first render; push it into the engine.',
    '    effect(() => this.scroll.setProps(this.config()));',
    '  }',
    '',
    '  getItemStyleText(item: RenderedItem<Item>) {',
    '    const snapshot = this.scroll.snapshot();',
    '    const style = calculateItemStyle({',
    "      containerTag: 'div',",
    "      direction: this.config().direction ?? 'vertical',",
    '      isHydrated: snapshot.isHydrated,',
    '      item,',
    '      itemSize: this.config().itemSize,',
    '      paddingStartX: getPaddingX(this.config().scrollPaddingStart, this.config().direction) + getPaddingX(this.config().stickyStart, this.config().direction),',
    '      paddingStartY: getPaddingY(this.config().scrollPaddingStart, this.config().direction) + getPaddingY(this.config().stickyStart, this.config().direction),',
    '      isRtl: snapshot.isRtl,',
    '    });',
    '  }',
    '}',
  ].join('\n');
}

/** Props shared by the table snippets. */
function tableConfigLines(state: ConfiguratorState): string[] {
  const lines = [ 'items,', 'flowTable: true,' ];
  if (state.tableColumnMode === 'first') {
    lines.push('autoSizeColumns: true,');
  }
  if (state.tableColumnMode === 'custom') {
    const widths = state.tableColumnWidths
      .split(',')
      .map((part) => Number.parseInt(part.trim(), 10))
      .filter((n) => Number.isFinite(n) && n > 0);
    lines.push(`columnWidths: [ ${ widths.join(', ') } ],`);
  }
  lines.push(`virtualScrollbar: ${ state.scrollbarStyle === 'virtual' || state.scrollbarStyle === 'custom' },`);
  lines.push(`stickyHeader: ${ state.stickyHeader },`, `stickyFooter: ${ state.stickyFooter },`);
  if (state.snap) {
    lines.push(`snap: '${ state.snapMode }',`);
  }
  if (state.infiniteScroll) {
    lines.push(`loadDistance: ${ state.loadDistance },`, 'loading,');
  }
  if (state.restoreOnPrepend) {
    lines.push('restoreScrollOnPrepend: true,');
  }
  if (state.initialScroll) {
    lines.push(`initialScrollIndex: ${ state.initialScrollIndex },`, `initialScrollAlign: '${ state.initialScrollAlign }',`);
  }
  if (state.keyboardActivation !== 'auto') {
    lines.push(`keyboardActivation: '${ state.keyboardActivation }',`);
  }
  if (state.ariaRole !== 'auto') {
    lines.push(`role: '${ state.ariaRole }',`);
  }
  lines.push(`ariaLabel: ${ quote(state.ariaLabel || 'Virtual scroll demo') },`);
  return lines;
}

function masonryConfigLines(state: ConfiguratorState): string[] {
  const lines = [
    'items,',
    'itemHeight: (item, index, width) => Math.round((104 + (index % 5) * 34 + ((item?.id ?? index) % 3) * 14) * (width / 240)),',
    `targetColumnWidth: ${ state.masonryTargetColumnWidth },`,
    `minColumns: ${ state.masonryMinColumns },`,
    `maxColumns: ${ state.masonryMaxColumns },`,
    `gap: ${ state.gap },`,
    `virtualScrollbar: ${ state.scrollbarStyle === 'virtual' || state.scrollbarStyle === 'custom' },`,
  ];
  if (state.ariaRole !== 'auto') {
    lines.push(`role: '${ state.ariaRole }',`);
  }
  lines.push(`ariaLabel: ${ quote(state.ariaLabel || 'Virtual scroll demo') },`);
  return lines;
}

function tableJsxProps(state: ConfiguratorState): string[] {
  const props = [ 'items={items}', 'flowTable' ];
  if (state.tableColumnMode === 'first') {
    props.push('autoSizeColumns');
  }
  if (state.tableColumnMode === 'custom') {
    const widths = state.tableColumnWidths
      .split(',')
      .map((part) => Number.parseInt(part.trim(), 10))
      .filter((n) => Number.isFinite(n) && n > 0);
    props.push(`columnWidths={[ ${ widths.join(', ') } ]}`);
  }
  if (state.scrollbarStyle === 'virtual' || state.scrollbarStyle === 'custom') {
    props.push('virtualScrollbar');
  }
  if (state.stickyHeader) {
    props.push('stickyHeader');
  }
  if (state.stickyFooter) {
    props.push('stickyFooter');
  }
  if (state.snap) {
    props.push(`snap="${ state.snapMode }"`);
  }
  if (state.infiniteScroll) {
    props.push(`loadDistance={${ state.loadDistance }}`, 'loading={loading}');
  }
  if (state.restoreOnPrepend) {
    props.push('restoreScrollOnPrepend');
  }
  if (state.initialScroll) {
    props.push(`initialScrollIndex={${ state.initialScrollIndex }}`, `initialScrollAlign="${ state.initialScrollAlign }"`);
  }
  if (state.keyboardActivation !== 'auto') {
    props.push(`keyboardActivation="${ state.keyboardActivation }"`);
  }
  if (state.ariaRole !== 'auto') {
    props.push(`role="${ state.ariaRole }"`);
  }
  props.push(`ariaLabel=${ JSON.stringify(state.ariaLabel || 'Virtual scroll demo') }`);
  return props;
}

function masonryJsxProps(state: ConfiguratorState): string[] {
  const props = [
    'items={items}',
    'itemHeight={(item: Item | undefined, index: number, width: number) => Math.round((104 + (index % 5) * 34 + ((item?.id ?? index) % 3) * 14) * (width / 240))}',
    `targetColumnWidth={${ state.masonryTargetColumnWidth }}`,
    `minColumns={${ state.masonryMinColumns }}`,
    `maxColumns={${ state.masonryMaxColumns }}`,
    `gap={${ state.gap }}`,
  ];
  if (state.scrollbarStyle === 'virtual' || state.scrollbarStyle === 'custom') {
    props.push('virtualScrollbar');
  }
  if (state.ariaRole !== 'auto') {
    props.push(`role="${ state.ariaRole }"`);
  }
  props.push(`ariaLabel=${ JSON.stringify(state.ariaLabel || 'Virtual scroll demo') }`);
  return props;
}

function reactTable(state: ConfiguratorState): string {
  return [
    "import { VirtualScrollTable } from '@pdanpdan/virtual-scroll-react';",
    "import { useEffect, useState } from 'react';",
    '',
    ...dataSourceLines(state),
    '',
    ...indentedCss(''),
    '',
    'export function Demo() {',
    '  const [items, setItems] = useState<Item[]>([]);',
    ...(state.infiniteScroll
      ? [ '  // Set this while a page is in flight; the engine suppresses load events.', '  const loading = false;' ]
      : []),
    '',
    '  useEffect(() => {',
    '    let cancelled = false;',
    '    createItems(0, ITEM_COUNT).then((next) => { if (!cancelled) setItems(next); });',
    '    return () => { cancelled = true; };',
    '  }, []);',
    '',
    '  return (',
    '    <div className="vs-demo">',
    '      <style>{demoCss}</style>',
    '      <VirtualScrollTable',
    indented(tableJsxProps(state), 8),
    '        style={{ blockSize: \'100%\' }}',
    '        header={<tr>{ [\'#\', \'Name\', \'Description\', \'Value\'].map((label) => <th className="vs-th" key={label}>{label}</th>) }</tr>}',
    ...(state.stickyFooter
      ? [ '        footer={<tr><td className="vs-td" colSpan={4}>Sticky footer</td></tr>}' ]
      : []),
    ...(state.infiniteScroll
      ? [ '        loadingContent={<tr><td className="vs-td" colSpan={4}>Loading…</td></tr>}' ]
      : []),
    '        renderItem={(item, slot) => (',
    '          <>',
    '            <td className="vs-td">{slot.index + 1}</td>',
    '            <td className="vs-td">{item?.text}</td>',
    '            <td className="vs-td">{item?.text}</td>',
    '            <td className="vs-td">{slot.index * 7}</td>',
    '          </>',
    '        )}',
    '      />',
    '    </div>',
    '  );',
    '}',
  ].join('\n');
}

function solidTable(state: ConfiguratorState): string {
  return [
    "import { VirtualScrollTable } from '@pdanpdan/virtual-scroll-solid';",
    "import { createSignal, onSettled } from 'solid-js';",
    '',
    ...dataSourceLines(state),
    '',
    ...indentedCss(''),
    '',
    'export function Demo() {',
    '  const [items, setItems] = createSignal<Item[]>([]);',
    ...(state.infiniteScroll
      ? [ '  // Set this while a page is in flight; the engine suppresses load events.', '  const loading = false;' ]
      : []),
    '',
    '  onSettled(() => {',
    '    createItems(0, ITEM_COUNT).then((next) => setItems(next));',
    '  });',
    '',
    '  return (',
    '    <div className="vs-demo">',
    '      <style>{demoCss}</style>',
    '      <VirtualScrollTable',
    indented(tableJsxProps(state).map((line) => (line === 'items={items}'
      ? 'items={items()}'
      : line)), 8),
    '        style={{ \'block-size\': \'100%\' }}',
    '        header={<tr>{ [\'#\', \'Name\', \'Description\', \'Value\'].map((label) => <th class="vs-th">{label}</th>) }</tr>}',
    ...(state.stickyFooter
      ? [ '        footer={<tr><td class="vs-td" colSpan={4}>Sticky footer</td></tr>}' ]
      : []),
    ...(state.infiniteScroll
      ? [ '        loadingContent={<tr><td class="vs-td" colSpan={4}>Loading…</td></tr>}' ]
      : []),
    '        renderItem={(item, slot) => (',
    '          <>',
    '            <td class="vs-td">{slot.index + 1}</td>',
    '            <td class="vs-td">{item?.text}</td>',
    '            <td class="vs-td">{item?.text}</td>',
    '            <td class="vs-td">{slot.index * 7}</td>',
    '          </>',
    '        )}',
    '      />',
    '    </div>',
    '  );',
    '}',
  ].join('\n');
}

function svelteTable(state: ConfiguratorState): string {
  return [
    '<script lang="ts">',
    "  import { VirtualScrollTable } from '@pdanpdan/virtual-scroll-svelte';",
    "  import type { VirtualScrollTableComponentProps } from '@pdanpdan/virtual-scroll-svelte';",
    "  import { onMount } from 'svelte';",
    '',
    ...indentedData(state, '  '),
    ...(state.infiniteScroll
      ? [ '', '  // Set this while a page is in flight; the engine suppresses load events.', '  let loading = $state(false);' ]
      : []),
    '',
    '  let items = $state<Item[]>([]);',
    '',
    '  onMount(async () => {',
    '    items = await createItems(0, ITEM_COUNT);',
    '  });',
    '',
    '  const config = $derived({',
    ...tableConfigLines(state).map((line) => `    ${ line }`),
    '  } as VirtualScrollTableComponentProps<Item>);',
    '',
    ...indentedCss('  '),
    '</script>',
    '',
    `<div class="vs-demo"${ state.rtl ? ' dir="rtl"' : '' }>`,
    '  <VirtualScrollTable props={config}>',
    '    {#snippet header()}',
    '      <tr><th class="vs-th">#</th><th class="vs-th">Name</th><th class="vs-th">Description</th><th class="vs-th">Value</th></tr>',
    '    {/snippet}',
    ...(state.stickyFooter
      ? [ '    {#snippet footer()}', '      <tr><td class="vs-td" colspan="4">Sticky footer</td></tr>', '    {/snippet}' ]
      : []),
    ...(state.infiniteScroll
      ? [ '    {#snippet loading()}', '      <tr><td class="vs-td" colspan="4">Loading…</td></tr>', '    {/snippet}' ]
      : []),
    '    {#snippet item({ item, index })}',
    '      <td class="vs-td">{index + 1}</td>',
    '      <td class="vs-td">{item?.text}</td>',
    '      <td class="vs-td">{item?.text}</td>',
    '      <td class="vs-td">{index * 7}</td>',
    '    {/snippet}',
    '  </VirtualScrollTable>',
    '</div>',
    '',
    '<svelte:head>',
    '  <style>{demoCss}</style>',
    '</svelte:head>',
  ].join('\n');
}

function angularTable(state: ConfiguratorState): string {
  return [
    "import { Component, signal } from '@angular/core';",
    "import { VirtualScrollTableComponent, type VirtualScrollTableComponentProps } from '@pdanpdan/virtual-scroll-angular';",
    '',
    ...dataSourceLines(state),
    '',
    '@Component({',
    "  selector: 'app-demo',",
    '  standalone: true,',
    '  imports: [VirtualScrollTableComponent],',
    '  template: `',
    `<div class="vs-demo"${ state.rtl ? ' dir="rtl"' : '' }>`,
    '      <virtual-scroll-table [props]="config()">',
    '        <ng-template #header><tr><th class="vs-th">#</th><th class="vs-th">Name</th><th class="vs-th">Description</th><th class="vs-th">Value</th></tr></ng-template>',
    ...(state.stickyFooter
      ? [ '        <ng-template #footer><tr><td class="vs-td" colspan="4">Sticky footer</td></tr></ng-template>' ]
      : []),
    ...(state.infiniteScroll
      ? [ '        <ng-template #loading><tr><td class="vs-td" colspan="4">Loading…</td></tr></ng-template>' ]
      : []),
    '        <ng-template #item let-item let-index="index">',
    '          <td class="vs-td">{{ index + 1 }}</td>',
    '          <td class="vs-td">{{ item?.text }}</td>',
    '          <td class="vs-td">{{ item?.text }}</td>',
    '          <td class="vs-td">{{ index * 7 }}</td>',
    '        </ng-template>',
    '      </virtual-scroll-table>',
    '    </div>',
    '  `,',
    '  styles: [\`',
    ...DEMO_CSS.split('\n').map((line) => `    ${ line }`),
    '  \`],',
    '})',
    'export class DemoComponent {',
    '  readonly items = signal<Item[]>([]);',
    ...(state.infiniteScroll
      ? [ '  // Set this while a page is in flight; the engine suppresses load events.', '  readonly loading = false;' ]
      : []),
    '',
    '  readonly config = (): VirtualScrollTableComponentProps<Item> => ({',
    ...tableConfigLines(state).map((line) => (line === 'items,'
      ? '    items: this.items(),'
      : `    ${ line }`)),
    '  });',
    '',
    '  constructor() {',
    '    createItems(0, ITEM_COUNT).then((items) => this.items.set(items));',
    '  }',
    '}',
  ].join('\n');
}

function masonryCardsJsx(state: ConfiguratorState, pad: string): string[] {
  return [
    `${ pad }<div className="vs-card">`,
    `${ pad }  <span className="vs-card-badge">#{card.index}</span>`,
    `${ pad }  <p className="vs-card-text">{card.item?.text}</p>`,
    `${ pad }  <span className="vs-card-meta">{Math.round(card.height)}px</span>`,
    `${ pad }</div>`,
  ];
}

function reactMasonry(state: ConfiguratorState): string {
  return [
    "import { VirtualScrollMasonry } from '@pdanpdan/virtual-scroll-react';",
    "import { useEffect, useState } from 'react';",
    '',
    ...dataSourceLines(state),
    '',
    ...indentedCss(''),
    '',
    'export function Demo() {',
    '  const [items, setItems] = useState<Item[]>([]);',
    '',
    '  useEffect(() => {',
    '    let cancelled = false;',
    '    createItems(0, ITEM_COUNT).then((next) => { if (!cancelled) setItems(next); });',
    '    return () => { cancelled = true; };',
    '  }, []);',
    '',
    '  return (',
    '    <div className="vs-demo">',
    '      <style>{demoCss}</style>',
    '      <VirtualScrollMasonry',
    indented(masonryJsxProps(state), 8),
    '        renderItem={(card) => (',
    ...masonryCardsJsx(state, '          '),
    '        )}',
    '      />',
    '    </div>',
    '  );',
    '}',
  ].join('\n');
}

function solidMasonry(state: ConfiguratorState): string {
  return [
    "import { VirtualScrollMasonry } from '@pdanpdan/virtual-scroll-solid';",
    "import { createSignal, onSettled } from 'solid-js';",
    '',
    ...dataSourceLines(state),
    '',
    ...indentedCss(''),
    '',
    'export function Demo() {',
    '  const [items, setItems] = createSignal<Item[]>([]);',
    '',
    '  onSettled(() => {',
    '    createItems(0, ITEM_COUNT).then((next) => setItems(next));',
    '  });',
    '',
    '  return (',
    '    <div className="vs-demo">',
    '      <style>{demoCss}</style>',
    '      <VirtualScrollMasonry',
    indented(masonryJsxProps(state).map((line) => (line === 'items={items}'
      ? 'items={items()}'
      : line)), 8),
    '        renderItem={(card) => (',
    ...masonryCardsJsx(state, '          ').map((line) => line.replaceAll('className=', 'class=')),
    '        )}',
    '      />',
    '    </div>',
    '  );',
    '}',
  ].join('\n');
}

function svelteMasonry(state: ConfiguratorState): string {
  return [
    '<script lang="ts">',
    "  import { VirtualScrollMasonry } from '@pdanpdan/virtual-scroll-svelte';",
    "  import type { VirtualScrollMasonryProps } from '@pdanpdan/virtual-scroll-svelte';",
    "  import { onMount } from 'svelte';",
    '',
    ...indentedData(state, '  '),
    '',
    '  let items = $state<Item[]>([]);',
    '',
    '  onMount(async () => {',
    '    items = await createItems(0, ITEM_COUNT);',
    '  });',
    '',
    '  const config = $derived({',
    ...masonryConfigLines(state).map((line) => `    ${ line }`),
    '  } as VirtualScrollMasonryProps<Item>);',
    '',
    ...indentedCss('  '),
    '</script>',
    '',
    '<div class="vs-demo">',
    '  <VirtualScrollMasonry props={config}>',
    '    {#snippet item({ item, index, height })}',
    '      <div class="vs-card" style="block-size: {height}px">',
    '        <span class="vs-card-badge">#{index}</span>',
    '        <p class="vs-card-text">{item?.text}</p>',
    '        <span class="vs-card-meta">{Math.round(height)}px</span>',
    '      </div>',
    '    {/snippet}',
    '  </VirtualScrollMasonry>',
    '</div>',
    '',
    '<svelte:head>',
    '  <style>{demoCss}</style>',
    '</svelte:head>',
  ].join('\n');
}

function angularMasonry(state: ConfiguratorState): string {
  return [
    "import { Component, signal } from '@angular/core';",
    "import { VirtualScrollMasonryComponent, type VirtualScrollMasonryComponentProps } from '@pdanpdan/virtual-scroll-angular';",
    '',
    ...dataSourceLines(state),
    '',
    '@Component({',
    "  selector: 'app-demo',",
    '  standalone: true,',
    '  imports: [VirtualScrollMasonryComponent],',
    '  template: `',
    '    <div class="vs-demo">',
    '      <virtual-scroll-masonry [props]="config()">',
    '        <ng-template #item let-item let-index="index" let-height="height">',
    '          <div class="vs-card" [style.block-size.px]="height">',
    '            <span class="vs-card-badge">#{{ index }}</span>',
    '            <p class="vs-card-text">{{ item?.text }}</p>',
    '            <span class="vs-card-meta">{{ height | number: \'1.0-0\' }}px</span>',
    '          </div>',
    '        </ng-template>',
    '      </virtual-scroll-masonry>',
    '    </div>',
    '  `,',
    '  styles: [\`',
    ...DEMO_CSS.split('\n').map((line) => `    ${ line }`),
    '  \`],',
    '})',
    'export class DemoComponent {',
    '  readonly items = signal<Item[]>([]);',
    '',
    '  readonly config = (): VirtualScrollMasonryComponentProps<Item> => ({',
    ...masonryConfigLines(state).map((line) => (line === 'items,'
      ? '    items: this.items(),'
      : `    ${ line }`)),
    '  });',
    '',
    '  constructor() {',
    '    createItems(0, ITEM_COUNT).then((items) => this.items.set(items));',
    '  }',
    '}',
  ].join('\n');
}

/** Generates the framework-independent Core / TS output. */
export function generateCore(state: ConfiguratorState): string {
  const derived = getDerived(state);
  const extensions = extensionBlock(state, 'core', 'Item')!;
  const dynamic = state.itemSizeMode === 'dynamic'
    || (state.direction === 'both' && state.columnWidthMode === 'dynamic');
  const role = state.ariaRole === 'auto'
    ? (derived.isGrid ? 'grid' : 'list')
    : state.ariaRole;
  const itemRole = role === 'grid'
    ? 'row'
    : role === 'tree'
      ? 'treeitem'
      : role === 'listbox'
        ? 'option'
        : role === 'menu'
          ? 'menuitem'
          : 'listitem';
  const horizontalClass = state.direction === 'horizontal'
    ? ' vs-item--horizontal'
    : '';
  const lines: string[] = [
    "import { createRenderModel, createVirtualScroll } from '@pdanpdan/virtual-scroll-core';",
    "import type { VirtualScrollExtension, VirtualScrollProps } from '@pdanpdan/virtual-scroll-core';",
    extensions.importLine,
    '',
    ...dataSourceLines(state),
    ...(staticSectionsBlock(state)
      ? [
        '',
        staticSectionsBlock(state)!,
      ]
      : []),
    '',
    ...indentedCss(''),
    '',
    'function applyStyle(element: HTMLElement, style: Record<string, string | number | undefined>) {',
    '  for (const [ key, value ] of Object.entries(style)) {',
    '    if (value !== undefined) {',
    '      element.style.setProperty(key.replace(/[A-Z]/g, (letter) => `-${ letter.toLowerCase() }`), String(value));',
    '    }',
    '  }',
    '}',
    '',
    'function applyAttrs(element: HTMLElement, attrs: Record<string, string | number | undefined>) {',
    '  for (const [ key, value ] of Object.entries(attrs)) {',
    '    if (value === undefined) {',
    '      element.removeAttribute(key);',
    '    } else {',
    '      element.setAttribute(key, String(value));',
    '    }',
    '  }',
    '}',
    '',
    'export async function mountDemo(root: HTMLElement) {',
    "  const style = document.createElement('style');",
    '  style.textContent = demoCss;',
    '',
    "  const demo = document.createElement('div');",
    "  demo.className = 'vs-demo';",
    "  const host = document.createElement('div');",
    "  host.className = 'vs-viewport';",
    '  host.tabIndex = 0;',
    ...(state.rtl
      ? [ "  host.style.direction = 'rtl';" ]
      : []),
    "  const wrapper = document.createElement('div');",
    ...(state.stickyHeader
      ? [
        "  const header = document.createElement('div');",
        "  header.className = 'vs-sticky-header';",
        "  header.textContent = 'Sticky header';",
        "  applyStyle(header, { position: 'sticky', insetBlockStart: '0', insetInlineStart: '0', minInlineSize: '100%', boxSizing: 'border-box', zIndex: '20' });",
      ]
      : []),
    ...(state.stickyFooter
      ? [
        "  const footer = document.createElement('div');",
        "  footer.className = 'vs-sticky-footer';",
        "  footer.textContent = 'Sticky footer';",
        "  applyStyle(footer, { position: 'sticky', insetBlockEnd: '0', insetInlineStart: '0', minInlineSize: '100%', boxSizing: 'border-box', zIndex: '20' });",
      ]
      : []),
    ...(state.infiniteScroll
      ? [
        "  const loadingEl = document.createElement('div');",
        "  loadingEl.className = 'vs-loading';",
        "  loadingEl.textContent = 'Loading…';",
      ]
      : []),
    '  root.append(style, demo);',
    '  demo.append(host);',
    ...(state.stickyHeader
      ? [ '  host.append(header);' ]
      : []),
    '  host.append(wrapper);',
    ...(state.infiniteScroll
      ? [ '  host.append(loadingEl);' ]
      : []),
    ...(state.stickyFooter
      ? [ '  host.append(footer);' ]
      : []),
    '',
    '  const items = await createItems(0, ITEM_COUNT);',
    ...(state.infiniteScroll
      ? [ '  const loading = false;' ]
      : []),
    '  const config: VirtualScrollProps<Item> = {',
    ...configLines(state, false).map((line) => `    ${ line }`),
    ...(state.infiniteScroll
      ? [ '    loading,' ]
      : []),
    `    container: ${ state.containerMode === 'window'
      ? 'window'
      : 'host' },`,
    '    hostRef: host,',
    '  };',
    '  let renderProps: VirtualScrollProps<Item> = config;',
    '',
    ...extensions.array.split('\n').map((line) => `  ${ line }`),
    '  const engine = createVirtualScroll(config, extensions);',
    '',
    '  host.setAttribute(\'aria-label\', config.ariaLabel ?? \'\');',
    '  host.setAttribute(\'role\', \'region\');',
    ...(state.infiniteScroll
      ? [
        "  loadingEl.style.visibility = config.loading ? 'visible' : 'hidden';",
        "  loadingEl.setAttribute('aria-live', 'polite');",
      ]
      : []),
    ...(state.stickyHeader || state.stickyFooter
      ? [
        '',
        '  function updateStickyPadding() {',
        '    renderProps = {',
        '      ...config,',
        `      stickyStart: { x: 0, y: ${ state.stickyHeader
          ? 'header.offsetHeight'
          : '0' } },`,
        `      stickyEnd: { x: 0, y: ${ state.stickyFooter
          ? 'footer.offsetHeight'
          : '0' } },`,
        '    };',
        '    engine.updateProps(renderProps);',
        '  }',
        '  const extraObserver = new ResizeObserver(updateStickyPadding);',
        ...(state.stickyHeader
          ? [ '  extraObserver.observe(header);' ]
          : []),
        ...(state.stickyFooter
          ? [ '  extraObserver.observe(footer);' ]
          : []),
      ]
      : []),
    '',
    '  const hostObserver = new ResizeObserver(() => engine.updateHostOffset());',
    '  hostObserver.observe(host);',
    ...(dynamic
      ? [
        '',
        '  const itemObserver = new ResizeObserver((entries) => {',
        '    const updates: Array<{ index: number; inlineSize: number; blockSize: number; element: HTMLElement; }> = [];',
        '    for (const entry of entries) {',
        '      const target = entry.target as HTMLElement;',
        '      const index = Number(target.dataset.index);',
        '      const colIndex = target.dataset.colIndex;',
        '      const box = entry.borderBoxSize?.[ 0 ];',
        '      const inlineSize = box?.inlineSize ?? target.offsetWidth;',
        '      const blockSize = box?.blockSize ?? target.offsetHeight;',
        '      if (colIndex !== undefined) {',
        '        updates.push({ index: -1, inlineSize, blockSize, element: target });',
        '      } else if (!Number.isNaN(index)) {',
        '        updates.push({ index, inlineSize, blockSize, element: target });',
        '      }',
        '    }',
        '    if (updates.length > 0) {',
        '      engine.updateItemSizes(updates);',
        '    }',
        '  });',
        '  let observedItems: HTMLElement[] = [];',
      ]
      : []),
    '',
    `  const role = '${ role }';`,
    `  const itemRole = '${ itemRole }';`,
    '  function render() {',
    '    const snapshot = engine.getSnapshot();',
    '    const model = createRenderModel<Item>({',
    '      props: renderProps,',
    '      renderedItems: snapshot.renderedItems,',
    '      renderedVirtualWidth: snapshot.renderedVirtualWidth,',
    '      renderedVirtualHeight: snapshot.renderedVirtualHeight,',
    '      isHydrated: snapshot.isHydrated,',
    '      isRtl: snapshot.isRtl,',
    '      scrollDetails: snapshot.scrollDetails,',
    '    });',
    '    applyStyle(host, model.containerStyle);',
    '    applyStyle(wrapper, model.wrapperStyle);',
    "    wrapper.setAttribute('role', role);",
    "    wrapper.setAttribute('aria-rowcount', String(config.items.length));",
    '    const fragment = document.createDocumentFragment();',
    '    const nextObserved: HTMLElement[] = [];',
    '    for (const rendered of snapshot.renderedItems) {',
    ...(derived.isGrid
      ? [
        "      const row = document.createElement('div');",
        "      row.className = 'vs-grid-row';",
        "      row.style.position = 'absolute';",
        '      applyStyle(row, model.getItemStyle(rendered));',
        '      applyAttrs(row, model.getItemAttrs(rendered));',
        "      row.setAttribute('role', itemRole);",
        '      for (let col = snapshot.columnRange.start; col < snapshot.columnRange.end; col++) {',
        "        const cell = document.createElement('div');",
        "        cell.className = 'vs-grid-cell';",
        '        cell.dataset.colIndex = String(col);',
        "        cell.setAttribute('role', 'gridcell');",
        '        applyStyle(cell, {',
        '          inlineSize: `${ engine.getColumnWidth(col) }px`,',
        '          marginInlineStart: col > 0 ? `${ config.columnGap ?? 0 }px` : 0,',
        '        });',
        "        const badge = document.createElement('span');",
        "        badge.className = 'vs-badge';",
        '        badge.textContent = `#${ rendered.index },${ col }`;',
        "        const text = document.createElement('span');",
        "        text.className = 'vs-item-text';",
        "        text.textContent = rendered.item?.text ?? '';",
        '        cell.append(badge, text);',
        '        row.append(cell);',
        '        nextObserved.push(cell);',
        '      }',
        '      nextObserved.push(row);',
        '      fragment.append(row);',
      ]
      : [
        "      const itemEl = document.createElement('div');",
        `      itemEl.className = 'vs-item${ horizontalClass }';`,
        "      itemEl.style.position = 'absolute';",
        '      applyStyle(itemEl, model.getItemStyle(rendered));',
        '      applyAttrs(itemEl, model.getItemAttrs(rendered));',
        "      itemEl.setAttribute('role', itemRole);",
        "      const badge = document.createElement('span');",
        "      badge.className = 'vs-badge';",
        '      badge.textContent = `#${ rendered.index }`;',
        "      const text = document.createElement('span');",
        "      text.className = 'vs-item-text';",
        "      text.textContent = rendered.item?.text ?? '';",
        '      itemEl.append(badge, text);',
        '      nextObserved.push(itemEl);',
        '      fragment.append(itemEl);',
      ]),
    '    }',
    ...(dynamic
      ? [
        '    for (const el of observedItems) {',
        '      itemObserver.unobserve(el);',
        '    }',
        '    wrapper.replaceChildren(fragment);',
        '    for (const el of nextObserved) {',
        '      itemObserver.observe(el);',
        '    }',
        '    observedItems = nextObserved;',
      ]
      : [ '    wrapper.replaceChildren(fragment);' ]),
    '  }',
    '',
    '  const unsubscribe = engine.subscribe(render);',
    '  engine.mount();',
    '  render();',
    ...(state.stickyHeader || state.stickyFooter
      ? [ '  updateStickyPadding();' ]
      : []),
    '',
    '  return () => {',
    '    unsubscribe();',
    '    engine.unmount();',
    '    hostObserver.disconnect();',
    ...(state.stickyHeader || state.stickyFooter
      ? [ '    extraObserver.disconnect();' ]
      : []),
    ...(dynamic
      ? [ '    itemObserver.disconnect();' ]
      : []),
    '    style.remove();',
    '    demo.remove();',
    '  };',
    '}',
    '',
  ];
  return lines.join('\n');
}

/** Generates the configurator output for a non-Vue adapter. */
export function generateFrameworkSfc(state: ConfiguratorState, mode: GenerateMode, framework: Framework): string {
  const derived = getDerived(state);
  switch (framework) {
    case 'react':
      if (derived.isTable) {
        return reactTable(state);
      }
      if (derived.isMasonry) {
        return reactMasonry(state);
      }
      return mode === 'component'
        ? reactComponent(state)
        : reactHook(state);
    case 'solid':
      return (derived.isTable
        ? solidTable(state)
        : derived.isMasonry
          ? solidMasonry(state)
          : mode === 'component'
            ? solidComponent(state)
            : solidHook(state)).replaceAll('className=', 'class=');
    case 'svelte':
      if (derived.isTable) {
        return svelteTable(state);
      }
      if (derived.isMasonry) {
        return svelteMasonry(state);
      }
      return mode === 'component'
        ? svelteComponent(state)
        : svelteStore(state);
    case 'angular':
      if (derived.isTable) {
        return angularTable(state);
      }
      if (derived.isMasonry) {
        return angularMasonry(state);
      }
      return mode === 'component'
        ? angularComponent(state)
        : angularService(state);
    default:
      return '';
  }
}
