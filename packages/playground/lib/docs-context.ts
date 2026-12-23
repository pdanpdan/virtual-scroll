import type { FrameworkTabId } from './framework-selection';

import { DEFAULT_BUFFER, DEFAULT_COLUMN_WIDTH, DEFAULT_ITEM_SIZE, DEFAULT_MASONRY_GAP, DEFAULT_MASONRY_MAX_COLUMNS, DEFAULT_MASONRY_MIN_COLUMNS, DEFAULT_MASONRY_SEGMENT_SIZE, DEFAULT_MASONRY_TARGET_COLUMN_WIDTH } from '@pdanpdan/virtual-scroll-vue';
import { computed } from 'vue';

import { DOCS_ANCHOR_PAGE } from './docs-pages';
import { extensionCustomExample, extensionExample, FRAMEWORK_DOCS, FRAMEWORK_SCROLLBAR_EXAMPLES } from './framework-docs';
import { useFrameworkSelection, WORKSPACE_FRAMEWORK_TABS } from './framework-selection';
import { normalizeHref } from './url';

export const docsDefaultValues = {
  buffer: DEFAULT_BUFFER,
  columnWidth: DEFAULT_COLUMN_WIDTH,
  itemSize: DEFAULT_ITEM_SIZE,
  masonryGap: DEFAULT_MASONRY_GAP,
  masonryMaxColumns: DEFAULT_MASONRY_MAX_COLUMNS,
  masonryMinColumns: DEFAULT_MASONRY_MIN_COLUMNS,
  masonrySegmentSize: DEFAULT_MASONRY_SEGMENT_SIZE,
  masonryTargetColumnWidth: DEFAULT_MASONRY_TARGET_COLUMN_WIDTH,
};

const headingLinkSelector = 'h2.docs-section-header > a, h3.docs-section-header > a, h3.docs-prop-header > a, h4.docs-prop-subheader > a';
let copyToastTimer: ReturnType<typeof setTimeout> | undefined;

const wedgeLinks = [
  {
    label: 'Flow table',
    href: normalizeHref('/essential-flow-table'),
  },
  {
    label: 'Scroll restoration',
    href: normalizeHref('/feature-scroll-restoration'),
  },
  {
    label: 'Masonry',
    href: normalizeHref('/essential-masonry'),
  },
  {
    label: 'Spreadsheet',
    href: normalizeHref('/pattern-spreadsheet'),
  },
  {
    label: 'Log viewer',
    href: normalizeHref('/pattern-log-viewer'),
  },
  {
    label: 'Diff',
    href: normalizeHref('/pattern-diff'),
  },
  {
    label: 'Search',
    href: normalizeHref('/pattern-search'),
  },
  {
    label: 'Independent scrollbars',
    href: normalizeHref('/feature-independent-scrollbars'),
  },
];

function fallbackCopy(text: string) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  textarea.remove();
}

function showCopyToast() {
  let toast = document.getElementById('docs-copy-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'docs-copy-toast';
    toast.className = 'toast toast-top toast-center';
    toast.innerHTML = '<div class="alert alert-success shadow-lg"><span class="text-sm font-semibold">Link copied to clipboard</span></div>';
    document.body.appendChild(toast);
  }
  clearTimeout(copyToastTimer);
  copyToastTimer = setTimeout(() => {
    toast.remove();
  }, 1500);
}

function handleHeadingLinkClick(event: MouseEvent) {
  const link = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>(headingLinkSelector);
  if (!link) {
    return;
  }
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(link.href).catch(() => fallbackCopy(link.href));
  } else {
    fallbackCopy(link.href);
  }
  showCopyToast();
}

function docsAnchorHref(anchor: string) {
  const page = DOCS_ANCHOR_PAGE[ anchor ];
  return page
    ? normalizeHref(`${ page }#${ anchor }`)
    : `#${ anchor }`;
}

let headingCopyInstalled = false;

function installHeadingCopy() {
  if (headingCopyInstalled || typeof document === 'undefined') {
    return;
  }
  headingCopyInstalled = true;
  document.addEventListener('click', handleHeadingLinkClick);
}

/** Shared state and helpers for every /docs/* page. */
export function useDocsContext() {
  const selectedFramework = useFrameworkSelection();
  const docsFramework = computed<FrameworkTabId>(() => (
    WORKSPACE_FRAMEWORK_TABS.some(({ id }) => id === selectedFramework.value)
      ? selectedFramework.value
      : 'vue'
  ));
  const docs = computed(() => FRAMEWORK_DOCS[ docsFramework.value ]);
  const isVue = computed(() => docsFramework.value === 'vue');
  const isCore = computed(() => docsFramework.value === 'core');
  const isAngular = computed(() => docsFramework.value === 'angular');
  const scrollbarExampleHref = computed(() => normalizeHref('/feature-independent-scrollbars'));
  const scrollbarExample = computed(() => (
    docsFramework.value === 'core'
      ? null
      : FRAMEWORK_SCROLLBAR_EXAMPLES[ docsFramework.value ]
  ));
  const componentNames = computed(() => ({
    table: isAngular.value
      ? 'VirtualScrollTableComponent'
      : 'VirtualScrollTable',
    masonry: isAngular.value
      ? 'VirtualScrollMasonryComponent'
      : 'VirtualScrollMasonry',
    scrollbar: isAngular.value
      ? 'VirtualScrollbarComponent'
      : 'VirtualScrollbar',
  }));

  function componentHeading(kind: 'table' | 'masonry' | 'scrollbar') {
    return `${ componentNames.value[ kind ] }${ isAngular.value ? '' : ' Component' }`;
  }

  const frameworkRows = computed(() => WORKSPACE_FRAMEWORK_TABS.map(({ id }) => FRAMEWORK_DOCS[ id ]));
  const docsPrompt = computed(() => [
    'Read https://pdanpdan.github.io/virtual-scroll/llms.txt',
    `and https://pdanpdan.github.io${ docs.value.llms }`,
    `for ${ docs.value.label }, then use ${ docs.value.packageName }`,
    'to render a virtualized list.',
  ].join('\n'));

  const eventPayload = computed(() => {
    const framework = docsFramework.value;
    const trigger = 'Fired when the scroll position comes within <code>loadDistance</code> of the end on that axis; suppressed while <code>loading</code> is <code>true</code> and while the axis is still flinging faster than <code>flingVelocity</code>.';
    if (framework === 'svelte' || framework === 'angular') {
      const note = framework === 'svelte'
        ? `${ trigger } The list component dispatches <code>{ direction, details }</code>; <code>VirtualScrollTable</code> calls <code>onLoad(direction, details)</code> with the same two values.`
        : `${ trigger } The <code>(load)</code> output carries <code>{ direction, details }</code>.`;
      return {
        load: '{ direction, details }',
        itemActivate: '{ index, item }',
        loadDescription: `${ note } <code>details</code> contains <code>{ velocity, direction }</code>: the scroll velocity and travel direction (<code>start</code> | <code>end</code> | <code>null</code>).`,
      };
    }
    return {
      load: '(direction: \'vertical\' | \'horizontal\', details: LoadDetails)',
      itemActivate: '(index: number, item: T | undefined)',
      loadDescription: `${ trigger } The first argument is the axis and the second is <code>{ velocity, direction }</code>: the scroll velocity and travel direction (<code>start</code> | <code>end</code> | <code>null</code>).`,
    };
  });

  function methodBadge(label: string) {
    if (isVue.value) {
      return label === 'component'
        ? 'Component'
        : label;
    }
    if (label === 'component') {
      return 'Component / controller';
    }
    return label === 'useVirtualScroll'
      ? docs.value.methods.badgeMain
      : docs.value.methods.badgeInternal;
  }

  function extensionSnippet(factory: string) {
    return extensionExample(docsFramework.value, factory);
  }

  function extensionInfiniteSnippet() {
    const statement = [
      'const infinite = useInfiniteLoadingExtension({',
      '  onLoad: (axis, { velocity, direction }) => {',
      '    // velocity: VU per millisecond along the axis; direction: \'start\' | \'end\' | null',
      '    void loadNextPage(axis, direction);',
      '  },',
      '  flingVelocity: 2, // skip while the axis is still flinging faster than this',
      '  preload: 0, // VU added to the threshold while scrolling towards the end',
      '});',
    ].join('\n');
    return extensionCustomExample(docsFramework.value, 'useInfiniteLoadingExtension', statement, 'infinite');
  }

  function extensionSnapshotsSnippet() {
    const statement = [
      'const snapshots = useSnapshotsExtension({',
      '  storage: \'session\', // \'memory\' (default) | \'session\' | \'local\' | a Storage object',
      '  key: \'virtual-scroll:snapshot\', // storage key for the persistent modes',
      '  autoSave: false, // save on every scroll end',
      '});',
    ].join('\n');
    const after = [
      '// When the list is left / unmounted:',
      'snapshots.save();',
      '',
      '// On a later visit, once the same items are in place again:',
      'snapshots.restore();',
      '',
      '// Forget the position for good:',
      'snapshots.clear();',
    ].join('\n');
    return extensionCustomExample(docsFramework.value, 'useSnapshotsExtension', statement, 'snapshots', after);
  }

  installHeadingCopy();

  return {
    componentHeading,
    componentNames,
    docs,
    docsAnchorHref,
    docsDefaultValues,
    docsFramework,
    docsPrompt,
    eventPayload,
    extensionInfiniteSnippet,
    extensionSnippet,
    extensionSnapshotsSnippet,
    frameworkRows,
    isAngular,
    isCore,
    isVue,
    methodBadge,
    scrollbarExample,
    scrollbarExampleHref,
    wedgeLinks,
  };
}
