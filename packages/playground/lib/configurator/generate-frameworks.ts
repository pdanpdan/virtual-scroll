/* eslint-disable no-template-curly-in-string -- emitted user code contains template literals */
import type { ConfiguratorState, Framework, GenerateMode } from './state';

import { sizeExpression } from './size-expression';
import { getDerived } from './state';

/** Import line and array for the extensions the current options enable. */
function extensionBlock(state: ConfiguratorState, framework: Framework): { importLine: string; array: string; } | null {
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

  return {
    importLine: `import { ${ names.join(', ') } } from '@pdanpdan/virtual-scroll-${ framework }';`,
    array: [
      'const extensions = [',
      ...calls.map((call) => `  ${ call },`),
      '];',
    ].join('\n'),
  };
}

function dataBlock(state: ConfiguratorState): string {
  return [
    'type Item = { id: number; label: string };',
    '',
    `const items: Item[] = Array.from({ length: ${ Math.max(1, state.itemCount) } }, (_, i) => ({`,
    '  id: i,',
    '  label: `Item ${i}`,',
    '}));',
  ].join('\n');
}

function sectionsBlock(state: ConfiguratorState): string | null {
  const derived = getDerived(state);
  if (!derived.hasSections) {
    return null;
  }
  const perSection = Math.max(1, state.itemsPerSection);
  return `const stickyIndices = Array.from({ length: Math.ceil(items.length / ${ perSection }) }, (_, i) => i * ${ perSection });`;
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

function jsxProps(state: ConfiguratorState): string[] {
  const derived = getDerived(state);
  const size = sizeExpression(state.itemSizeMode, state.itemSizeBase, state.itemSizeAlt, state.itemSizeMin, state.itemSizeMax, true, true);
  const columnWidth = sizeExpression(state.columnWidthMode, state.columnWidthBase, state.columnWidthAlt, state.columnWidthMin, state.columnWidthMax, false, true);
  const props = [
    'items={items}',
    `itemSize={${ size }}`,
    `direction="${ state.direction }"`,
    `bufferBefore={${ state.bufferBefore }}`,
    `bufferAfter={${ state.bufferAfter }}`,
    `gap={${ state.gap }}`,
    `columnGap={${ state.columnGap }}`,
  ];
  if (state.direction === 'both') {
    props.push(`columnCount={${ state.columnCount }}`, `columnWidth={${ columnWidth }}`);
    if (state.columnWidthMode === 'dynamic') {
      props.push(`defaultColumnWidth={${ state.defaultColumnWidth }}`);
    }
  }
  if (state.itemSizeMode === 'dynamic') {
    props.push(`defaultItemSize={${ state.defaultItemSize }}`);
  }
  if (state.scrollbarStyle === 'virtual' || state.scrollbarStyle === 'custom') {
    props.push('virtualScrollbar');
  }
  if (state.snap) {
    props.push(`snap="${ state.snapMode }"`);
  }
  if (state.stickyHeader) {
    props.push('stickyHeader');
  }
  if (state.stickyFooter) {
    props.push('stickyFooter');
  }
  if (derived.hasSections) {
    props.push('stickyIndices={stickyIndices}');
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
  if (state.scrollPadding) {
    props.push(`scrollPaddingStart={${ state.scrollPaddingStart }}`, `scrollPaddingEnd={${ state.scrollPaddingEnd }}`);
  }
  if (state.ssrRange) {
    props.push(`ssrRange={{ start: ${ state.ssrStart }, end: ${ state.ssrEnd } }}`);
  }
  if (state.ariaRole !== 'auto') {
    props.push(`role="${ state.ariaRole }"`);
  }
  if (derived.supportsKeyboardActivation && state.keyboardActivation !== 'auto') {
    props.push(`keyboardActivation="${ state.keyboardActivation }"`);
  }
  props.push(`ariaLabel=${ JSON.stringify(state.ariaLabel || 'Virtual scroll demo') }`);
  return props;
}

function indented(lines: string[], spaces: number): string {
  const pad = ' '.repeat(spaces);
  return lines.map((line) => `${ pad }${ line }`).join('\n');
}

function reactComponent(state: ConfiguratorState): string {
  const extensions = extensionBlock(state, 'react');
  return [
    "import { VirtualScroll } from '@pdanpdan/virtual-scroll-react';",
    ...(extensions
      ? [ extensions.importLine ]
      : []),
    '',
    dataBlock(state),
    ...(sectionsBlock(state)
      ? [
        sectionsBlock(state)!,
      ]
      : []),
    ...(extensions
      ? [ '', extensions.array ]
      : []),
    '',
    'export function Demo() {',
    ...(state.infiniteScroll
      ? [ '  // Set this while a page is in flight; the engine suppresses load events.', '  const loading = false;' ]
      : []),
    '  return (',
    '    <VirtualScroll',
    indented(jsxProps(state), 6),
    ...(extensions
      ? [ '      extensions={extensions}' ]
      : []),
    `      style={{ blockSize: 400${ state.rtl ? ', direction: \'rtl\'' : '' } }}`,
    ...(state.stickyHeader
      ? [ '      header={<div className="row">Sticky header</div>}' ]
      : []),
    ...(state.stickyFooter
      ? [ '      footer={<div className="row">Sticky footer</div>}' ]
      : []),
    ...(state.infiniteScroll
      ? [ '      loadingContent={<div className="row">Loading…</div>}' ]
      : []),
    '      renderItem={(item) => <div className="row">{item?.label}</div>}',
    '    />',
    '  );',
    '}',
  ].join('\n');
}

function reactHook(state: ConfiguratorState): string {
  const extensions = extensionBlock(state, 'react');
  return [
    "import { useVirtualScroll } from '@pdanpdan/virtual-scroll-react';",
    "import { useState } from 'react';",
    ...(extensions
      ? [ extensions.importLine ]
      : []),
    '',
    dataBlock(state),
    ...(sectionsBlock(state)
      ? [
        sectionsBlock(state)!,
      ]
      : []),
    ...(extensions
      ? [ '', extensions.array ]
      : []),
    '',
    'export function Demo() {',
    '  const [host, setHost] = useState<HTMLDivElement | null>(null);',
    '  const vs = useVirtualScroll({',
    indented(configLines(state, false), 4),
    '    container: host ?? undefined,',
    '    hostRef: host ?? undefined,',
    `  }${ extensions
      ? ', extensions'
      : '' });`,
    '',
    '  return (',
    '    <div ref={setHost} style={{ blockSize: 400, overflow: \'auto\' }}>',
    '      <div style={{ position: \'relative\', blockSize: `${vs.totalHeight}px` }}>',
    '        {vs.renderedItems.map(item => (',
    '          <div',
    '            key={item.index}',
    '            style={{ position: \'absolute\', transform: `translateY(${item.offset.y}px)`, inlineSize: \'100%\' }}',
    '          >',
    '            {item.item.label}',
    '          </div>',
    '        ))}',
    '      </div>',
    '    </div>',
    '  );',
    '}',
  ].join('\n');
}

function solidComponent(state: ConfiguratorState): string {
  const extensions = extensionBlock(state, 'solid');
  return [
    "import { VirtualScroll } from '@pdanpdan/virtual-scroll-solid';",
    ...(extensions
      ? [ extensions.importLine ]
      : []),
    '',
    dataBlock(state),
    ...(sectionsBlock(state)
      ? [
        sectionsBlock(state)!,
      ]
      : []),
    ...(extensions
      ? [ '', extensions.array ]
      : []),
    '',
    'export function Demo() {',
    ...(state.infiniteScroll
      ? [ '  // Set this while a page is in flight; the engine suppresses load events.', '  const loading = false;' ]
      : []),
    '  return (',
    `    <div style="block-size: 400px${ state.rtl ? '; direction: rtl' : '' }">`,
    '      <VirtualScroll',
    indented(jsxProps(state), 8),
    ...(extensions
      ? [ '        extensions={extensions}' ]
      : []),
    ...(state.stickyHeader
      ? [ '        header={<div class="row">Sticky header</div>}' ]
      : []),
    ...(state.stickyFooter
      ? [ '        footer={<div class="row">Sticky footer</div>}' ]
      : []),
    ...(state.infiniteScroll
      ? [ '        loadingContent={<div class="row">Loading…</div>}' ]
      : []),
    '        renderItem={(item) => <div class="row">{item?.label}</div>}',
    '      />',
    '    </div>',
    '  );',
    '}',
  ].join('\n');
}

function solidHook(state: ConfiguratorState): string {
  const extensions = extensionBlock(state, 'solid');
  return [
    "import { createVirtualScroll } from '@pdanpdan/virtual-scroll-solid';",
    "import { createSignal, For } from 'solid-js';",
    ...(extensions
      ? [ extensions.importLine ]
      : []),
    '',
    dataBlock(state),
    ...(sectionsBlock(state)
      ? [
        sectionsBlock(state)!,
      ]
      : []),
    ...(extensions
      ? [ '', extensions.array ]
      : []),
    '',
    'export function Demo() {',
    '  const [host, setHost] = createSignal<HTMLDivElement>();',
    '  const vs = createVirtualScroll(() => ({',
    indented(configLines(state, false), 4),
    '    container: host(),',
    '    hostRef: host(),',
    `  })${ extensions
      ? ', extensions'
      : '' });`,
    '',
    '  return (',
    '    <div ref={setHost} style="block-size: 400px; overflow: auto">',
    '      <div style={{ position: \'relative\', blockSize: `${vs.snapshot().totalHeight}px` }}>',
    '        <For each={vs.snapshot().renderedItems}>',
    '          {(item) => (',
    '            <div',
    '              style={{ position: \'absolute\', transform: `translateY(${item.offset.y}px)`, inlineSize: \'100%\' }}',
    '            >',
    '              {item.item.label}',
    '            </div>',
    '          )}',
    '        </For>',
    '      </div>',
    '    </div>',
    '  );',
    '}',
  ].join('\n');
}

function svelteComponent(state: ConfiguratorState): string {
  const extensions = extensionBlock(state, 'svelte');
  return [
    '<script lang="ts">',
    "  import { VirtualScroll } from '@pdanpdan/virtual-scroll-svelte';",
    "  import type { VirtualScrollComponentProps } from '@pdanpdan/virtual-scroll-svelte';",
    ...(extensions
      ? [ `  ${ extensions.importLine }` ]
      : []),
    '',
    ...dataBlock(state).split('\n').map((line) => `  ${ line }`),
    ...(sectionsBlock(state)
      ? [ `  ${ sectionsBlock(state) }` ]
      : []),
    ...(extensions
      ? [ '', `  ${ extensions.array.split('\n').join('\n  ') }` ]
      : []),
    ...(state.infiniteScroll
      ? [ '', '  // Set this while a page is in flight; the engine suppresses load events.', '  let loading = false;' ]
      : []),
    '',
    '  const config: VirtualScrollComponentProps<Item> = {',
    ...configLines(state).map((line) => `    ${ line }`),
    '  };',
    '</script>',
    '',
    `<div style="block-size: 400px${ state.rtl ? '; direction: rtl' : '' }">`,
    `  <VirtualScroll props={config}${ extensions
      ? ' {extensions}'
      : '' } let:item>`,
    ...(state.stickyHeader
      ? [ '    <div slot="header" class="row">Sticky header</div>' ]
      : []),
    ...(state.stickyFooter
      ? [ '    <div slot="footer" class="row">Sticky footer</div>' ]
      : []),
    ...(state.infiniteScroll
      ? [ '    <div slot="loading" class="row">Loading…</div>' ]
      : []),
    '    <div class="row">{item.item?.label}</div>',
    '  </VirtualScroll>',
    '</div>',
  ].join('\n');
}

function svelteStore(state: ConfiguratorState): string {
  const extensions = extensionBlock(state, 'svelte');
  return [
    '<script lang="ts">',
    "  import { createVirtualScrollStore } from '@pdanpdan/virtual-scroll-svelte';",
    ...(extensions
      ? [ `  ${ extensions.importLine }` ]
      : []),
    '',
    ...dataBlock(state).split('\n').map((line) => `  ${ line }`),
    ...(sectionsBlock(state)
      ? [ `  ${ sectionsBlock(state) }` ]
      : []),
    ...(extensions
      ? [ '', `  ${ extensions.array.split('\n').join('\n  ') }` ]
      : []),
    '',
    '  let host: HTMLDivElement | undefined;',
    '  const config = () => ({',
    ...configLines(state, false).map((line) => `    ${ line }`),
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
    '  $: scroll.setProps(config());',
    '</script>',
    '',
    '<div bind:this={host} style="block-size: 400px; overflow: auto">',
    '  <div style="position: relative; block-size: {$scroll.totalHeight}px">',
    '    {#each $scroll.renderedItems as item (item.index)}',
    '      <div style="position: absolute; inline-size: 100%; transform: translateY({item.offset.y}px)">',
    '        {item.item.label}',
    '      </div>',
    '    {/each}',
    '  </div>',
    '</div>',
  ].join('\n');
}

function angularComponent(state: ConfiguratorState): string {
  const extensions = extensionBlock(state, 'angular');
  return [
    "import { Component } from '@angular/core';",
    "import { VirtualScrollComponent } from '@pdanpdan/virtual-scroll-angular';",
    ...(extensions
      ? [ extensions.importLine ]
      : []),
    '',
    dataBlock(state),
    ...(sectionsBlock(state)
      ? [
        sectionsBlock(state)!,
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
    `    <div style="block-size: 400px${ state.rtl ? '; direction: rtl' : '' }">`,
    `      <virtual-scroll [props]="config"${ extensions
      ? ' [extensions]="extensionList"'
      : '' }>`,
    ...(state.stickyHeader
      ? [ '        <ng-template #header><div class="row">Sticky header</div></ng-template>' ]
      : []),
    ...(state.stickyFooter
      ? [ '        <ng-template #footer><div class="row">Sticky footer</div></ng-template>' ]
      : []),
    ...(state.infiniteScroll
      ? [ '        <ng-template #loading><div class="row">Loading…</div></ng-template>' ]
      : []),
    '        <ng-template #item let-item>{{ item?.label }}</ng-template>',
    '      </virtual-scroll>',
    '    </div>',
    '  `,',
    '})',
    'export class DemoComponent {',
    ...(state.infiniteScroll
      ? [ '  // Set this while a page is in flight; the engine suppresses load events.', '  readonly loading = false;' ]
      : []),
    '  readonly config = {',
    ...configLines(state).map((line) => `    ${ line }`),
    '  };',
    ...(extensions
      ? [ '', '  readonly extensionList = extensions;' ]
      : []),
    '}',
  ].join('\n');
}

function angularService(state: ConfiguratorState): string {
  const extensions = extensionBlock(state, 'angular');
  return [
    "import { Component, effect, ElementRef, viewChild } from '@angular/core';",
    "import { injectVirtualScroll } from '@pdanpdan/virtual-scroll-angular';",
    ...(extensions
      ? [ extensions.importLine ]
      : []),
    '',
    dataBlock(state),
    ...(sectionsBlock(state)
      ? [
        sectionsBlock(state)!,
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
    '    <div #host style="block-size: 400px; overflow: auto">',
    '      <div style="position: relative">',
    '        @for (item of scroll.snapshot().renderedItems; track item.index) {',
    '          <div style="position: absolute; inline-size: 100%">{{ item.item.label }}</div>',
    '        }',
    '      </div>',
    '    </div>',
    '  `,',
    '})',
    'export class DemoComponent {',
    "  readonly host = viewChild<ElementRef<HTMLDivElement>>('host');",
    '  readonly config = () => ({',
    ...configLines(state, false).map((line) => `    ${ line }`),
    '    container: this.host()?.nativeElement,',
    '    hostRef: this.host()?.nativeElement,',
    '  });',
    '  readonly scroll = injectVirtualScroll({',
    '    props: this.config,',
    ...(extensions
      ? [ '    extensions,' ]
      : []),
    '  });',
    '',
    '  constructor() {',
    '    // The host exists after the first render; push it into the engine.',
    '    effect(() => this.scroll.setProps(this.config()));',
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
    '',
    dataBlock(state),
    '',
    'export function Demo() {',
    ...(state.infiniteScroll
      ? [ '  // Set this while a page is in flight; the engine suppresses load events.', '  const loading = false;' ]
      : []),
    '  return (',
    '    <VirtualScrollTable',
    indented(tableJsxProps(state), 6),
    `      style={{ blockSize: 400${ state.rtl ? ', direction: \'rtl\'' : '' } }}`,
    '      header={<tr>{ [\'#\', \'Name\', \'Description\', \'Value\'].map((label) => <th key={label}>{label}</th>) }</tr>}',
    ...(state.stickyFooter
      ? [ '      footer={<tr><td colSpan={4}>Sticky footer</td></tr>}' ]
      : []),
    ...(state.infiniteScroll
      ? [ '      loadingContent={<tr><td colSpan={4}>Loading…</td></tr>}' ]
      : []),
    '      renderItem={(item, slot) => (',
    '        <>',
    '          <td>{slot.index + 1}</td>',
    '          <td>{item?.label}</td>',
    '          <td>{item?.label} description</td>',
    '          <td>{slot.index * 7}</td>',
    '        </>',
    '      )}',
    '    />',
    '  );',
    '}',
  ].join('\n');
}

function solidTable(state: ConfiguratorState): string {
  return [
    "import { VirtualScrollTable } from '@pdanpdan/virtual-scroll-solid';",
    '',
    dataBlock(state),
    '',
    'export function Demo() {',
    ...(state.infiniteScroll
      ? [ '  // Set this while a page is in flight; the engine suppresses load events.', '  const loading = false;' ]
      : []),
    '  return (',
    `    <div style="block-size: 400px${ state.rtl ? '; direction: rtl' : '' }">`,
    '      <VirtualScrollTable',
    indented(tableJsxProps(state), 8),
    '        header={<tr>{ [\'#\', \'Name\', \'Description\', \'Value\'].map((label) => <th>{label}</th>) }</tr>}',
    ...(state.stickyFooter
      ? [ '        footer={<tr><td colSpan={4}>Sticky footer</td></tr>}' ]
      : []),
    ...(state.infiniteScroll
      ? [ '        loadingContent={<tr><td colSpan={4}>Loading…</td></tr>}' ]
      : []),
    '        renderItem={(item, slot) => (',
    '          <>',
    '            <td>{slot.index + 1}</td>',
    '            <td>{item?.label}</td>',
    '            <td>{item?.label} description</td>',
    '            <td>{slot.index * 7}</td>',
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
    '',
    ...dataBlock(state).split('\n').map((line) => `  ${ line }`),
    ...(state.infiniteScroll
      ? [ '', '  // Set this while a page is in flight; the engine suppresses load events.', '  let loading = false;' ]
      : []),
    '',
    '  const config: VirtualScrollTableComponentProps<Item> = {',
    ...tableConfigLines(state).map((line) => `    ${ line }`),
    '  };',
    '</script>',
    '',
    `<div style="block-size: 400px${ state.rtl ? '; direction: rtl' : '' }">`,
    '  <VirtualScrollTable props={config}>',
    '    <tr slot="header"><th>#</th><th>Name</th><th>Description</th><th>Value</th></tr>',
    ...(state.stickyFooter
      ? [ '    <tr slot="footer"><td colspan="4">Sticky footer</td></tr>' ]
      : []),
    ...(state.infiniteScroll
      ? [ '    <tr slot="loading"><td colspan="4">Loading…</td></tr>' ]
      : []),
    '    <svelte:fragment slot="item" let:item let:index>',
    '      <td>{index + 1}</td>',
    '      <td>{item?.label}</td>',
    '      <td>{item?.label} description</td>',
    '      <td>{index * 7}</td>',
    '    </svelte:fragment>',
    '  </VirtualScrollTable>',
    '</div>',
  ].join('\n');
}

function angularTable(state: ConfiguratorState): string {
  return [
    "import { Component } from '@angular/core';",
    "import { VirtualScrollTableComponent } from '@pdanpdan/virtual-scroll-angular';",
    '',
    dataBlock(state),
    '',
    '@Component({',
    "  selector: 'app-demo',",
    '  standalone: true,',
    '  imports: [VirtualScrollTableComponent],',
    '  template: `',
    `    <div style="block-size: 400px${ state.rtl ? '; direction: rtl' : '' }">`,
    '      <virtual-scroll-table [props]="config">',
    '        <ng-template #header><tr><th>#</th><th>Name</th><th>Description</th><th>Value</th></tr></ng-template>',
    ...(state.stickyFooter
      ? [ '        <ng-template #footer><tr><td colspan="4">Sticky footer</td></tr></ng-template>' ]
      : []),
    ...(state.infiniteScroll
      ? [ '        <ng-template #loading><tr><td colspan="4">Loading…</td></tr></ng-template>' ]
      : []),
    '        <ng-template #item let-item let-index="index">',
    '          <td>{{ index + 1 }}</td>',
    '          <td>{{ item?.label }}</td>',
    '          <td>{{ item?.label }} description</td>',
    '          <td>{{ index * 7 }}</td>',
    '        </ng-template>',
    '      </virtual-scroll-table>',
    '    </div>',
    '  `,',
    '})',
    'export class DemoComponent {',
    ...(state.infiniteScroll
      ? [ '  // Set this while a page is in flight; the engine suppresses load events.', '  readonly loading = false;' ]
      : []),
    '  readonly config = {',
    ...tableConfigLines(state).map((line) => `    ${ line }`),
    '  };',
    '}',
  ].join('\n');
}

function reactMasonry(state: ConfiguratorState): string {
  return [
    "import { VirtualScrollMasonry } from '@pdanpdan/virtual-scroll-react';",
    '',
    dataBlock(state),
    '',
    'export function Demo() {',
    '  return (',
    '    <VirtualScrollMasonry',
    indented(masonryJsxProps(state), 6),
    '      style={{ blockSize: 400 }}',
    '      renderItem={(card) => <div style={{ blockSize: card.height }}>{card.item?.label}</div>}',
    '    />',
    '  );',
    '}',
  ].join('\n');
}

function solidMasonry(state: ConfiguratorState): string {
  return [
    "import { VirtualScrollMasonry } from '@pdanpdan/virtual-scroll-solid';",
    '',
    dataBlock(state),
    '',
    'export function Demo() {',
    '  return (',
    '    <div style="block-size: 400px">',
    '      <VirtualScrollMasonry',
    indented(masonryJsxProps(state), 8),
    '        renderItem={(card) => <div style={{ blockSize: `${card.height}px` }}>{card.item?.label}</div>}',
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
    '',
    ...dataBlock(state).split('\n').map((line) => `  ${ line }`),
    '',
    '  const config: VirtualScrollMasonryProps<Item> = {',
    ...masonryConfigLines(state).map((line) => `    ${ line }`),
    '  };',
    '</script>',
    '',
    '<div style="block-size: 400px">',
    '  <VirtualScrollMasonry props={config} let:item let:height>',
    '    <div style="block-size: {height}px">{item?.label}</div>',
    '  </VirtualScrollMasonry>',
    '</div>',
  ].join('\n');
}

function angularMasonry(state: ConfiguratorState): string {
  return [
    "import { Component } from '@angular/core';",
    "import { VirtualScrollMasonryComponent } from '@pdanpdan/virtual-scroll-angular';",
    '',
    dataBlock(state),
    '',
    '@Component({',
    "  selector: 'app-demo',",
    '  standalone: true,',
    '  imports: [VirtualScrollMasonryComponent],',
    '  template: `',
    '    <div style="block-size: 400px">',
    '      <virtual-scroll-masonry [props]="config">',
    '        <ng-template #item let-item let-height="height">',
    '          <div [style.block-size.px]="height">{{ item?.label }}</div>',
    '        </ng-template>',
    '      </virtual-scroll-masonry>',
    '    </div>',
    '  `,',
    '})',
    'export class DemoComponent {',
    '  readonly config = {',
    ...masonryConfigLines(state).map((line) => `    ${ line }`),
    '  };',
    '}',
  ].join('\n');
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
      if (derived.isTable) {
        return solidTable(state);
      }
      if (derived.isMasonry) {
        return solidMasonry(state);
      }
      return mode === 'component'
        ? solidComponent(state)
        : solidHook(state);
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
