export interface DocsPage {
  /** Route path without the site base. */
  path: string;
  label: string;
  description: string;
}

export const DOCS_PAGES: DocsPage[] = [
  {
    path: '/docs',
    label: 'Getting Started',
    description: 'Introduction, key features, installation, framework adapters and usage modes.',
  },
  {
    path: '/docs/sizing-performance',
    label: 'Sizing & Performance',
    description: 'Sizing modes, performance advice and rules for authoring virtualized content.',
  },
  {
    path: '/docs/components',
    label: 'Components',
    description: 'VirtualScroll, VirtualScrollTable, VirtualScrollMasonry and VirtualScrollbar reference.',
  },
  {
    path: '/docs/headless',
    label: 'Headless & Extensions',
    description: 'Headless adapter APIs, composables, extension contract and built-in extension reference.',
  },
  {
    path: '/docs/api',
    label: 'API Reference',
    description: 'Shared types, methods, engine internals and SSR support.',
  },
];

export const DOCS_PAGE_BY_PATH = Object.fromEntries(
  DOCS_PAGES.map((page) => [ page.path, page ]),
) as Record<string, DocsPage>;

/**
 * Maps every section anchor defined on a docs page to the docs page that owns
 * it, so cross-page links can stay anchor-based in the templates.
 */
export const DOCS_ANCHOR_PAGE: Record<string, string> = {};

function registerAnchors(pagePath: string, anchors: string[]) {
  for (const anchor of anchors) {
    DOCS_ANCHOR_PAGE[ anchor ] = pagePath;
  }
}

registerAnchors('/docs', [
  'introduction',
  'features',
  'quick-start',
  'frameworks',
  'first-example',
  'usage-modes',
]);

registerAnchors('/docs/sizing-performance', [
  'performance',
  'other-performance-advice',
  'authoring-content',
  'sizing-guide',
]);

registerAnchors('/docs/components', [
  'virtual-scroll',
  'props',
  'core-configuration',
  'grid-configuration',
  'features-behavior',
  'accessibility',
  'accessibility-2',
  'scroll-alignment',
  'advanced-performance',
  'slots',
  'scrollbar-slot-props',
  'events',
  'keyboard-navigation',
  'css-classes',
  'css-variables',
  'methods',
  'properties',
  'methods-2',
  'virtual-scroll-table',
  'table-props',
  'table-shared',
  'virtual-scroll-masonry',
  'masonry-props',
  'masonry-slot',
  'masonry-exposed',
  'virtual-scrollbar',
  'scrollbar-props',
  'scrollbar-events',
]);

registerAnchors('/docs/headless', [
  'extensions',
  'composables',
  'use-virtual-scroll',
  'parameters',
  'return-value',
  'rendered-dimensions',
  'is-hydrated',
  'is-rtl',
  'scale-factors',
  'component-offset',
  'use-virtual-scroll-masonry',
  'use-virtual-scroll-sizes',
  'parameters-2',
  'return-value-2',
  'use-virtual-scrollbar',
  'parameters-3',
  'return-value-3',
  'use-virtual-scroll-inertia',
  'parameters-4',
  'return-value-4',
  'use-virtual-scroll-keyboard',
  'parameters-5',
  'keyboard-activation-models',
  'return-value-5',
  'use-virtual-scroll-observers',
  'parameters-6',
  'return-value-6',
  'headless-api',
  'extension-reference',
  'extension-contract',
  'use-rtl-extension',
  'parameters-7',
  'behavior',
  'use-snapping-extension',
  'parameters-8',
  'behavior-2',
  'use-sticky-extension',
  'parameters-9',
  'behavior-3',
  'use-infinite-loading-extension',
  'parameters-10',
  'behavior-4',
  'use-prepend-restoration-extension',
  'parameters-11',
  'behavior-5',
  'use-snapshots-extension',
  'parameters-13',
  'return-value-13',
  'behavior-7',
  'use-coordinate-scaling-extension',
  'parameters-12',
  'behavior-6',
]);

registerAnchors('/docs/api', [
  'api-reference',
  'types',
  'scroll-direction',
  'scroll-direction-2',
  'scroll-axis',
  'scroll-axis-2',
  'scroll-details',
  'rendered-item',
  'column-range',
  'load-details',
  'scroll-snapshot',
  'virtual-scroll-props',
  'sticky-params',
  'use-virtual-scrollbar-props',
  'scroll-to-index-options',
  'scroll-alignment-options',
  'alignments',
  'snap-modes',
  'use-virtual-scroll-sizes-props',
  'fenwick-tree',
  'methods-3',
  'method-scrolltoindex',
  'method-scrolltooffset',
  'method-refresh',
  'method-remeasureitem',
  'method-updateitemsize',
  'method-updateitemsizes',
  'method-updatehostoffset',
  'method-updatedirection',
  'method-getcolumnwidth',
  'method-getrowheight',
  'method-getrowoffset',
  'method-getcolumnoffset',
  'method-getitemoffset',
  'method-getitemsize',
  'method-getrowindexat',
  'method-getcolindexat',
  'method-getitemariaprops',
  'method-getcellariaprops',
  'method-stopprogrammaticscroll',
  'method-setactiveindex',
  'method-handleitemactivate',
  'method-handlescrollcorrection',
  'method-getitembasesize',
  'method-getsizeat',
  'method-initializesizes',
  'method-handlepointerdown',
  'method-handlepointermove',
  'method-handlepointerup',
  'method-handlewheel',
  'method-stopinertia',
  'method-handlekeydown',
  'method-setitemref',
  'utility-functions',
  'ssr-support',
]);
