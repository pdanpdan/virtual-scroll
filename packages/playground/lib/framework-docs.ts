/* eslint-disable no-template-curly-in-string -- code samples intentionally show template literals */
import type { FrameworkTabId } from './framework-selection';

export type UsageTone = 'compiled' | 'source' | 'headless' | 'cdn' | 'cdn-examples';

export interface FrameworkUsageLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface FrameworkUsageCard {
  title: string;
  description: string;
  lang: string;
  code: string;
  bullets: string[];
  tone: UsageTone;
  links?: FrameworkUsageLink[];
}

export interface FrameworkRenderSurface {
  title: string;
  description: string;
  items?: string[];
}

export interface FrameworkDocs {
  id: FrameworkTabId;
  label: string;
  packageName: string;
  peer: string;
  stylesheet: string | null;
  install: string;
  intro: string;
  quickStart: {
    lang: string;
    code: string;
  };
  usage: FrameworkUsageCard[];
  component: {
    heading: string;
    label: string;
    description: string;
    note?: string;
  };
  render: {
    heading: string;
    description: string;
    surfaces: FrameworkRenderSurface[];
    example?: {
      lang: string;
      code: string;
    };
  };
  events: {
    available: boolean;
    columnLabel: string;
    names: {
      scroll: string;
      load: string;
      itemActivate: string;
      visibleRangeChange: string;
    };
    note?: string;
  };
  extensions: {
    heading: string;
    description: string;
    lang: string;
    code: string;
    wiring: string;
  };
  headless: {
    heading: string;
    name: string;
    kind: string;
    description: string;
    lang: string;
    code: string;
    notes: string[];
  };
  methods: {
    intro: string;
    badgeMain: string;
    badgeInternal: string;
  };
  internalEntry: string;
  llms: string;
}

const VUE_USAGE: FrameworkUsageCard[] = [
  {
    title: 'Compiled Component',
    description: 'Recommended for most projects. Uses pre-compiled JavaScript.',
    lang: 'ts',
    code: 'import { VirtualScroll } from "@pdanpdan/virtual-scroll-vue";\nimport "@pdanpdan/virtual-scroll-vue/style.css";',
    bullets: [
      'Compatible with all modern bundlers.',
      '<strong>Import the CSS yourself.</strong>',
    ],
    tone: 'compiled',
  },
  {
    title: 'Original Vue SFC',
    description: 'Import the source and compile it with your own toolchain.',
    lang: 'ts',
    code: 'import VS from "@pdanpdan/virtual-scroll-vue/VirtualScroll.vue";',
    bullets: [
      'Enables better tree-shaking in your build.',
      'Styles handled by your Vue loader.',
    ],
    tone: 'source',
  },
  {
    title: 'Headless Composable',
    description: 'You render the markup: the composable hands back the window to mount and the scroll state.',
    lang: 'ts',
    code: "import { useVirtualScroll } from '@pdanpdan/virtual-scroll-vue';\n\nconst props = computed(() => ({ items: items.value, itemSize: 50, hostRef: scrollEl.value }));\nconst { renderedItems, scrollDetails } = useVirtualScroll(props);",
    bullets: [
      'Render <code>renderedItems</code> yourself, at the offsets it returns.',
      'Extensions go in the second argument - see <a href="#composables" class="link link-secondary">Composables</a>.',
    ],
    tone: 'headless',
  },
  {
    title: 'CDN Usage',
    description: 'Use directly in the browser without a build step.',
    lang: 'html',
    code: '<script src="https://cdn.jsdelivr.net/npm/vue@3/dist/vue.global.prod.js"></script>\n<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@pdanpdan/virtual-scroll-vue/dist/virtual-scroll.css">\n<script src="https://cdn.jsdelivr.net/npm/@pdanpdan/virtual-scroll-vue/dist/index.js"></script>',
    bullets: [
      'No installation required.',
      'Available via <code>window.VirtualScroll</code>.',
    ],
    tone: 'cdn',
  },
  {
    title: 'CDN Stand-alone Examples',
    description: 'Stand-alone HTML pages that load Vue and the library from a CDN.',
    lang: '',
    code: '',
    bullets: [],
    tone: 'cdn-examples',
    links: [
      { label: 'Main Index', href: '/virtual-scroll/umd/index.html', external: true },
      { label: 'Vertical Fixed', href: '/virtual-scroll/umd/essential-vertical-fixed.html', external: true },
      { label: 'Vertical Dynamic', href: '/virtual-scroll/umd/essential-vertical-dynamic.html', external: true },
      { label: 'Horizontal Fixed', href: '/virtual-scroll/umd/essential-horizontal-fixed.html', external: true },
      { label: 'Horizontal Dynamic', href: '/virtual-scroll/umd/essential-horizontal-dynamic.html', external: true },
      { label: 'Grid Fixed', href: '/virtual-scroll/umd/essential-grid-fixed.html', external: true },
      { label: 'Grid Dynamic', href: '/virtual-scroll/umd/essential-grid-dynamic.html', external: true },
      { label: 'Custom Scrollbar', href: '/virtual-scroll/umd/feature-custom-scrollbar.html', external: true },
      { label: 'Infinite Scroll', href: '/virtual-scroll/umd/feature-infinite-scroll.html', external: true },
      { label: 'Sticky Sections', href: '/virtual-scroll/umd/feature-sticky-sections.html', external: true },
      { label: 'Chat Interface', href: '/virtual-scroll/umd/pattern-chat.html', external: true },
      { label: 'Semantic Table', href: '/virtual-scroll/umd/pattern-table.html', external: true },
    ],
  },
];

export const FRAMEWORK_DOCS: Record<FrameworkTabId, FrameworkDocs> = {
  vue: {
    id: 'vue',
    label: 'Vue 3',
    packageName: '@pdanpdan/virtual-scroll-vue',
    peer: 'vue ^3.5',
    stylesheet: '@pdanpdan/virtual-scroll-vue/style.css',
    install: 'pnpm add @pdanpdan/virtual-scroll-vue',
    intro: 'Vue 3 uses the engine through the <code>VirtualScroll</code> component and composables.',
    quickStart: {
      lang: 'vue',
      code: '<script setup>\nimport { VirtualScroll } from \'@pdanpdan/virtual-scroll-vue\';\nimport \'@pdanpdan/virtual-scroll-vue/style.css\';\n\nconst items = Array.from({ length: 10_000 }, (_, i) => ({ id: i, label: `Item ${ i }` }));\n</script>\n\n<template>\n  <VirtualScroll :items="items" :item-size="50" class="h-96">\n    <template #item="{ item }">{{ item.label }}</template>\n  </VirtualScroll>\n</template>',
    },
    usage: VUE_USAGE,
    component: {
      heading: 'VirtualScroll Component (Vue)',
      label: 'VirtualScroll',
      description: 'The Vue component: pass items and an <code>item</code> slot, and it mounts the rows around the scroll position and patches them as you scroll. It works vertically, horizontally and in grids.',
      note: 'React, Solid, Svelte and Angular expose the same engine props through their own component surface; their render props/templates are described under <a href="#slots" class="link link-primary">Rendering Surfaces</a>.',
    },
    render: {
      heading: 'Slots',
      description: 'Scoped slots render item content and optional chrome, and a scoped scrollbar slot can replace the built-in scrollbar markup.',
      surfaces: [],
      example: undefined,
    },
    events: {
      available: true,
      columnLabel: 'Event',
      names: {
        scroll: 'scroll',
        load: 'load',
        itemActivate: 'itemActivate',
        visibleRangeChange: 'visibleRangeChange',
      },
    },
    extensions: {
      heading: 'Usage with Composable',
      description: 'When using the low-level <code>useVirtualScroll</code> composable:',
      lang: 'ts',
      code: "import {\n  useVirtualScroll,\n  useRtlExtension,\n  useSnappingExtension\n} from '@pdanpdan/virtual-scroll-vue';\n\nconst vs = useVirtualScroll(props, [\n  useRtlExtension(),\n  useSnappingExtension()\n]);",
      wiring: 'Pass them as the second argument of <code>useVirtualScroll(props, extensions)</code>; the Vue list and table components wire the built-ins in this order: <code>rtl</code>, <code>coordinate-scaling</code>, <code>snapping</code>, <code>sticky</code>, <code>infinite-loading</code>, <code>prepend-restoration</code>.',
    },
    headless: {
      heading: 'Composables',
      name: 'useVirtualScroll',
      kind: 'composable',
      description: 'The engine behind the component, for custom markup or a custom wrapper.',
      lang: 'ts',
      code: "import { useVirtualScroll } from '@pdanpdan/virtual-scroll-vue';\nimport { computed, ref } from 'vue';\n\nconst items = ref(Array.from({ length: 1000 }, (_, i) => ({ id: i, label: `Item ${ i }` })));\nconst scrollEl = ref<HTMLElement | null>(null);\nconst props = computed(() => ({\n  items: items.value,\n  itemSize: 50,\n  direction: 'vertical',\n  hostRef: scrollEl.value\n}));\n\nconst {\n  renderedItems,\n  scrollDetails,\n  totalHeight,\n  scrollToIndex\n} = useVirtualScroll(props);",
      notes: [
        'Accepts a <code>MaybeRefOrGetter</code> to a <code>VirtualScrollProps</code> object.',
        'Returns Vue refs for the rendered window and scroll state; extensions go in the second argument.',
        'Detailed helper composables (inertia, keyboard, observers, sizing) follow below for Vue.',
      ],
    },
    methods: {
      intro: 'Detailed reference for the methods exposed on the <code>VirtualScroll</code> component instance (via a template <code>ref</code>) and for the helpers returned by the composables - the badge names the owning API. Engine methods (<code>scrollToIndex</code>, <code>scrollToOffset</code>, <code>refresh</code>, sizing/index getters, etc.) are available on both the component instance and <code>useVirtualScroll</code>; <code>remeasureItem</code>, <code>getItemAriaProps</code>, <code>getCellAriaProps</code>, <code>setActiveIndex</code> and <code>handleItemActivate</code> are component-level helpers. Helpers badged <code>useVirtualScrollSizes</code> belong to the internal sizing layer (<code>@pdanpdan/virtual-scroll-vue/internal</code>, no compatibility guarantee).',
      badgeMain: 'useVirtualScroll',
      badgeInternal: 'useVirtualScrollSizes',
    },
    internalEntry: '@pdanpdan/virtual-scroll-vue/internal',
    llms: '/virtual-scroll/llms-vue.txt',
  },
  react: {
    id: 'react',
    label: 'React',
    packageName: '@pdanpdan/virtual-scroll-react',
    peer: 'react >=18',
    stylesheet: null,
    install: 'pnpm add @pdanpdan/virtual-scroll-react',
    intro: 'React uses the engine through the <code>VirtualScroll</code> component and the <code>useVirtualScroll</code> hook.',
    quickStart: {
      lang: 'tsx',
      code: "import { VirtualScroll } from '@pdanpdan/virtual-scroll-react';\n\nconst items = Array.from({ length: 10_000 }, (_, i) => ({ id: i, label: `Item ${ i }` }));\n\nexport function Demo() {\n  return (\n    <VirtualScroll\n      items={items}\n      itemSize={50}\n      style={{ blockSize: 384 }}\n      renderItem={(item) => <div>{item?.label}</div>}\n    />\n  );\n}",
    },
    usage: [
      {
        title: 'Component',
        description: 'Render-prop component with no required stylesheet import.',
        lang: 'tsx',
        code: "import { VirtualScroll } from '@pdanpdan/virtual-scroll-react';\n\n<VirtualScroll\n  items={items}\n  itemSize={48}\n  style={{ blockSize: 400 }}\n  renderItem={(item) => <div>{item?.label}</div>}\n/>",
        bullets: [
          'Layout uses inline styles; scrollbar and table rules are injected at runtime as <code>&lt;style&gt;</code> tags.',
          'Props, keyboard navigation and built-in extensions match the shared engine.',
          'Forward a <code>ref</code> to reach the engine methods.',
        ],
        tone: 'compiled',
      },
      {
        title: 'Headless Hook',
        description: 'You render the markup: the hook returns a stable snapshot and the engine.',
        lang: 'tsx',
        code: "import { useVirtualScroll } from '@pdanpdan/virtual-scroll-react';\n\nconst vs = useVirtualScroll({\n  items,\n  itemSize: 48,\n  container: host ?? undefined,\n  hostRef: host ?? undefined,\n});\n\nvs.renderedItems.map((item) => (\n  <div key={item.index} style={{ position: 'absolute', transform: `translateY(${item.offset.y}px)` }}>\n    {item.item?.label}\n  </div>\n));",
        bullets: [
          'Re-renders when the scroll state, measurements or props change; the snapshot is stable between updates.',
          'Exposes <code>engine</code> and <code>setProps</code> alongside the snapshot.',
          'Pass extensions as the second argument; they are fixed for the engine lifetime.',
        ],
        tone: 'headless',
      },
      {
        title: 'Table & Masonry',
        description: 'Dedicated components for real table rows and masonry columns.',
        lang: 'tsx',
        code: "import { VirtualScrollMasonry, VirtualScrollTable } from '@pdanpdan/virtual-scroll-react';\n\n<VirtualScrollTable\n  items={items}\n  itemSize={40}\n  flowTable\n  autoSizeColumns\n  header={<tr><th>#</th><th>Name</th></tr>}\n  renderItem={(item, slot) => (\n    <><td>{slot.index + 1}</td><td>{item?.label}</td></>\n  )}\n/>\n\n<VirtualScrollMasonry\n  items={cards}\n  itemHeight={(item, index) => 80 + (index % 4) * 30}\n  targetColumnWidth={240}\n  renderItem={(card) => (\n    <div style={{ blockSize: `${card.height}px` }}>{card.item?.label}</div>\n  )}\n/>",
        bullets: [
          'Use <code>flowTable</code> with <code>autoSizeColumns</code> or <code>columnWidths</code> for table flow.',
          'Use <code>itemHeight</code> + <code>targetColumnWidth</code> for masonry.',
          'Use <code>renderScrollbar</code> for custom scrollbar markup, or the standalone <code>VirtualScrollbar</code> component.',
        ],
        tone: 'source',
      },
      {
        title: 'Styles & Entry Points',
        description: 'No stylesheet import is required; a source entry is exported for advanced builds.',
        lang: 'ts',
        code: "import { VirtualScroll } from '@pdanpdan/virtual-scroll-react';\n// Source entry for bundlers that compile the library source:\n// import { VirtualScroll } from '@pdanpdan/virtual-scroll-react/source';",
        bullets: [
          '<code>react</code> 18 or newer is a peer dependency.',
          'Layout uses inline styles; scrollbar and table rules are injected at runtime as <code>&lt;style&gt;</code> tags.',
          'See the <a href="/virtual-scroll/llms-react.txt" target="_blank" rel="noopener" class="link link-secondary">React quick reference</a> for the full prop and event list.',
        ],
        tone: 'cdn',
      },
    ],
    component: {
      heading: 'VirtualScroll Component (React)',
      label: 'VirtualScroll',
      description: 'The React render-prop component owns the scroll container, wrapper and item offsets; <code>renderItem(item, slot)</code> returns the markup for one row. It accepts the shared engine props as camelCase props plus React-specific render and callback props.',
      note: 'React forwards a <code>ref</code> to the engine and uses <code>renderItem</code>, <code>header</code>, <code>footer</code> and <code>loadingContent</code> props instead of Vue slots.',
    },
    render: {
      heading: 'Render Props & Surfaces',
      description: 'React components render item content and chrome through props rather than named slots.',
      surfaces: [
        {
          title: 'renderItem(item, slot)',
          description: 'Required render prop for individual rows. The second argument receives the engine slot props: <code>item</code>, <code>index</code>, <code>offset</code>, <code>columnRange</code>, sticky flags, <code>isActive</code>, and the ARIA/gap helpers.',
        },
        {
          title: 'header / footer',
          description: 'Elements rendered above or below the virtualized items; combine with <code>stickyHeader</code> / <code>stickyFooter</code> to measure and reserve their space.',
        },
        {
          title: 'loadingContent',
          description: 'Element rendered in the loading slot while <code>loading</code> is true; the slot space is reserved while present.',
        },
        {
          title: 'renderScrollbar',
          description: 'Custom scrollbar renderer on <code>VirtualScrollTable</code> and <code>VirtualScrollMasonry</code>; <code>VirtualScrollbar</code> is the standalone one-axis component for list scroll bars.',
        },
      ],
      example: {
        lang: 'tsx',
        code: "import { VirtualScroll } from '@pdanpdan/virtual-scroll-react';\n\n<VirtualScroll\n  items={items}\n  itemSize={48}\n  renderItem={(item, slot) => (\n    <div data-index={slot.index} style={{ blockSize: '100%' }}>\n      {slot.index}: {item?.label}\n    </div>\n  )}\n  header={<div>Header</div>}\n  footer={<div>Footer</div>}\n/>",
      },
    },
    events: {
      available: true,
      columnLabel: 'Callback prop',
      names: {
        scroll: 'onScroll',
        load: 'onLoad',
        itemActivate: 'onItemActivate',
        visibleRangeChange: 'onVisibleRangeChange',
      },
    },
    extensions: {
      heading: 'Usage with Hook',
      description: 'When using the low-level <code>useVirtualScroll</code> hook:',
      lang: 'tsx',
      code: "import { useRtlExtension, useSnappingExtension, useVirtualScroll } from '@pdanpdan/virtual-scroll-react';\n\nconst vs = useVirtualScroll(props, [\n  useRtlExtension(),\n  useSnappingExtension(),\n]);",
      wiring: 'Pass extensions as the second argument of <code>useVirtualScroll(props, extensions)</code>, or append to the built-in set with the <code>VirtualScroll</code> <code>extensions</code> prop. List and table components already include RTL, coordinate scaling, snapping, sticky, infinite-loading and prepend-restoration; the hook always runs RTL and coordinate scaling.',
    },
    headless: {
      heading: 'Headless Hook',
      name: 'useVirtualScroll',
      kind: 'hook',
      description: 'The hook behind the React component, for custom markup or a custom wrapper.',
      lang: 'tsx',
      code: "import { useVirtualScroll } from '@pdanpdan/virtual-scroll-react';\nimport { useState } from 'react';\n\nexport function Demo({ items }: { items: { id: number; label: string }[] }) {\n  const [host, setHost] = useState<HTMLDivElement | null>(null);\n  const vs = useVirtualScroll({\n    items,\n    itemSize: 48,\n    container: host ?? undefined,\n    hostRef: host ?? undefined,\n  });\n\n  return (\n    <div ref={setHost} style={{ blockSize: 400, overflow: 'auto' }}>\n      <div style={{ position: 'relative', blockSize: `${vs.renderedVirtualHeight}px` }}>\n        {vs.renderedItems.map((item) => (\n          <div key={item.index} style={{ position: 'absolute', insetBlockStart: 0, insetInlineStart: 0, transform: `translateY(${item.offset.y}px)`, inlineSize: '100%' }}>\n            {item.item?.label}\n          </div>\n        ))}\n      </div>\n    </div>\n  );\n}",
      notes: [
        'Re-renders when scroll state, measurements or props change, with a stable snapshot between updates.',
        'Returns the snapshot fields plus <code>engine</code> and <code>setProps</code>.',
        'Extensions are passed as the second argument and are fixed for the engine lifetime.',
      ],
    },
    methods: {
      intro: 'Detailed reference for the shared engine methods. They are exposed on the component instance (via a <code>ref</code>) and on the engine returned by <code>useVirtualScroll</code>; the badge names the owning API. Component-level helpers such as <code>remeasureItem</code>, the ARIA getters, <code>setActiveIndex</code> and <code>handleItemActivate</code> belong to the component/controller surface. Helpers badged <code>core/internal</code> come from the internal engine layer (<code>@pdanpdan/virtual-scroll-core/internal</code>, no compatibility guarantee).',
      badgeMain: 'ref · useVirtualScroll',
      badgeInternal: 'core/internal',
    },
    internalEntry: '@pdanpdan/virtual-scroll-core/internal',
    llms: '/virtual-scroll/llms-react.txt',
  },
  solid: {
    id: 'solid',
    label: 'Solid',
    packageName: '@pdanpdan/virtual-scroll-solid',
    peer: 'solid-js >=2',
    stylesheet: null,
    install: 'pnpm add @pdanpdan/virtual-scroll-solid',
    intro: 'Solid uses the engine through the <code>VirtualScroll</code> component and the <code>createVirtualScroll</code> signal helper.',
    quickStart: {
      lang: 'tsx',
      code: "import { VirtualScroll } from '@pdanpdan/virtual-scroll-solid';\n\nconst items = Array.from({ length: 10_000 }, (_, i) => ({ id: i, label: `Item ${ i }` }));\n\nexport function Demo() {\n  return (\n    <VirtualScroll\n      items={items}\n      itemSize={50}\n      style={{ 'block-size': '384px' }}\n      renderItem={(item) => <div>{item?.label}</div>}\n    />\n  );\n}",
    },
    usage: [
      {
        title: 'Component',
        description: 'Render-prop component with no stylesheet import required.',
        lang: 'tsx',
        code: "import { VirtualScroll } from '@pdanpdan/virtual-scroll-solid';\n\n<VirtualScroll\n  items={items}\n  itemSize={48}\n  style={{ 'block-size': '400px' }}\n  renderItem={(item) => <div class=\"row\">{item?.label}</div>}\n/>",
        bullets: [
          'Use Solid class and style conventions; layout uses inline styles and scrollbar/table rules are injected at runtime as <code>&lt;style&gt;</code> tags. Size the component host itself.',
          'Props, keyboard navigation and built-in extensions match the shared engine.',
          'Use the headless <code>createVirtualScroll</code> signal to call engine methods.',
        ],
        tone: 'compiled',
      },
      {
        title: 'Headless Signal',
        description: 'Reactive props getter returning a snapshot signal and the engine.',
        lang: 'tsx',
        code: "import { createVirtualScroll } from '@pdanpdan/virtual-scroll-solid';\nimport { createSignal, For } from 'solid-js';\n\nconst [host, setHost] = createSignal<HTMLDivElement>();\nconst vs = createVirtualScroll(() => ({\n  items,\n  itemSize: 48,\n  container: host(),\n  hostRef: host(),\n}));\n\n<For each={vs.snapshot().renderedItems}>\n  {(item) => <div>{item.item?.label}</div>}\n</For>",
        bullets: [
          'Takes a props getter so Solid tracking feeds the engine without copying props.',
          'Mounts automatically with the component and cleans up on dispose.',
          'Extensions are the second argument and are fixed for the engine lifetime.',
        ],
        tone: 'headless',
      },
      {
        title: 'Table & Masonry',
        description: 'Dedicated components for real table rows and responsive masonry columns.',
        lang: 'tsx',
        code: "import { VirtualScrollMasonry, VirtualScrollTable } from '@pdanpdan/virtual-scroll-solid';\n\n<VirtualScrollTable\n  items={items}\n  itemSize={40}\n  flowTable\n  autoSizeColumns\n  header={<tr><th>#</th><th>Name</th></tr>}\n  renderItem={(item, slot) => (\n    <><td>{slot.index + 1}</td><td>{item?.label}</td></>\n  )}\n/>\n\n<VirtualScrollMasonry\n  items={cards}\n  itemHeight={(item, index) => 80 + (index % 4) * 30}\n  targetColumnWidth={240}\n  renderItem={(card) => (\n    <div style={{ blockSize: `${card.height}px` }}>{card.item?.label}</div>\n  )}\n/>",
        bullets: [
          'Use <code>flowTable</code> with <code>autoSizeColumns</code> or <code>columnWidths</code> for table flow.',
          'Use <code>itemHeight</code> + <code>targetColumnWidth</code> for masonry.',
          'Use <code>renderScrollbar</code> for custom scrollbar markup, or the standalone <code>VirtualScrollbar</code> component.',
        ],
        tone: 'source',
      },
      {
        title: 'Styles & Entry Points',
        description: 'No stylesheet import is required; a source entry is exported for advanced builds.',
        lang: 'ts',
        code: "import { VirtualScroll } from '@pdanpdan/virtual-scroll-solid';\n// Source entry for bundlers that compile the library source:\n// import { VirtualScroll } from '@pdanpdan/virtual-scroll-solid/source';",
        bullets: [
          '<code>solid-js</code> 2 or newer is a peer dependency.',
          'Layout uses inline styles; scrollbar and table rules are injected at runtime as <code>&lt;style&gt;</code> tags.',
          'See the <a href="/virtual-scroll/llms-solid.txt" target="_blank" rel="noopener" class="link link-secondary">Solid quick reference</a> for the full prop and event list.',
        ],
        tone: 'cdn',
      },
    ],
    component: {
      heading: 'VirtualScroll Component (Solid)',
      label: 'VirtualScroll',
      description: 'The Solid render-prop component owns the scroll geometry; <code>renderItem(item, slot)</code> returns the row markup and receives the engine slot props. It accepts the shared engine props as camelCase props plus Solid-specific render and callback props.',
      note: 'Solid uses <code>renderItem</code>, <code>header</code>, <code>footer</code>, <code>loadingContent</code> and <code>extensions</code> props instead of Vue slots; use <code>createVirtualScroll</code> when you need to call engine methods directly.',
    },
    render: {
      heading: 'Render Props & Surfaces',
      description: 'Solid components render item content and chrome through props rather than named slots.',
      surfaces: [
        {
          title: 'renderItem(item, slot)',
          description: 'Required render prop for individual rows. The second argument receives the engine slot props: <code>item</code>, <code>index</code>, <code>offset</code>, <code>columnRange</code>, sticky flags, <code>isActive</code>, and the ARIA/gap helpers.',
        },
        {
          title: 'header / footer',
          description: 'JSX rendered above or below the virtualized items; combine with <code>stickyHeader</code> / <code>stickyFooter</code> to measure and reserve their space.',
        },
        {
          title: 'loadingContent',
          description: 'JSX rendered in the loading slot while <code>loading</code> is true; the slot space is reserved while present.',
        },
        {
          title: 'renderScrollbar',
          description: 'Custom scrollbar renderer on <code>VirtualScrollTable</code> and <code>VirtualScrollMasonry</code>; <code>VirtualScrollbar</code> is the standalone one-axis component for list scroll bars.',
        },
      ],
      example: {
        lang: 'tsx',
        code: "import { VirtualScroll } from '@pdanpdan/virtual-scroll-solid';\n\n<VirtualScroll\n  items={items}\n  itemSize={48}\n  renderItem={(item, slot) => (\n    <div data-index={slot.index} style={{ blockSize: '100%' }}>\n      {slot.index}: {item?.label}\n    </div>\n  )}\n  header={<div>Header</div>}\n  footer={<div>Footer</div>}\n/>",
      },
    },
    events: {
      available: true,
      columnLabel: 'Callback prop',
      names: {
        scroll: 'onScroll',
        load: 'onLoad',
        itemActivate: 'onItemActivate',
        visibleRangeChange: 'onVisibleRangeChange',
      },
    },
    extensions: {
      heading: 'Usage with Signal',
      description: 'When using the low-level <code>createVirtualScroll</code> helper:',
      lang: 'tsx',
      code: "import { createVirtualScroll, useRtlExtension, useSnappingExtension } from '@pdanpdan/virtual-scroll-solid';\n\nconst vs = createVirtualScroll(() => props, [\n  useRtlExtension(),\n  useSnappingExtension(),\n]);",
      wiring: 'Pass extensions as the second argument of <code>createVirtualScroll(props, extensions)</code>, or append to the built-in set with the <code>VirtualScroll</code> <code>extensions</code> prop. List and table components already include RTL, coordinate scaling, snapping, sticky, infinite-loading and prepend-restoration; <code>createVirtualScroll</code> always runs RTL and coordinate scaling.',
    },
    headless: {
      heading: 'Headless Signal',
      name: 'createVirtualScroll',
      kind: 'signal',
      description: 'Creates a signal-backed reactive snapshot for custom markup or a custom wrapper.',
      lang: 'tsx',
      code: "import { createVirtualScroll } from '@pdanpdan/virtual-scroll-solid';\nimport { createSignal, For } from 'solid-js';\n\nexport function Demo() {\n  const [host, setHost] = createSignal<HTMLDivElement>();\n  const vs = createVirtualScroll(() => ({\n    items,\n    itemSize: 48,\n    container: host(),\n    hostRef: host(),\n  }));\n\n  return (\n    <div ref={setHost} style=\"block-size: 400px; overflow: auto\">\n      <div style={{ position: 'relative', blockSize: `${vs.snapshot().renderedVirtualHeight}px` }}>\n        <For each={vs.snapshot().renderedItems}>\n          {(item) => (\n            <div style={{ position: 'absolute', insetBlockStart: 0, insetInlineStart: 0, transform: `translateY(${item.offset.y}px)`, inlineSize: '100%' }}>\n              {item.item?.label}\n            </div>\n          )}\n        </For>\n      </div>\n    </div>\n  );\n}",
      notes: [
        'Takes a props getter; Solid tracking feeds the engine without copying the object every render.',
        'Returns <code>engine</code> and a <code>snapshot()</code> signal that is stable between changes.',
        'Mounts automatically with the component and cleans up on dispose; extensions are fixed for the engine lifetime.',
      ],
    },
    methods: {
      intro: 'Detailed reference for the shared engine methods exposed by the engine returned from <code>createVirtualScroll</code> (the headless list engine). The Solid components are controlled through props and do not expose a ref; use the headless API when you need imperative access. Component-level helpers such as <code>remeasureItem</code>, the ARIA getters, <code>setActiveIndex</code> and <code>handleItemActivate</code> live on the core controller layer, not on the signal return. Helpers badged <code>core/internal</code> come from the internal engine layer (<code>@pdanpdan/virtual-scroll-core/internal</code>, no compatibility guarantee).',
      badgeMain: 'createVirtualScroll',
      badgeInternal: 'core/internal',
    },
    internalEntry: '@pdanpdan/virtual-scroll-core/internal',
    llms: '/virtual-scroll/llms-solid.txt',
  },
  svelte: {
    id: 'svelte',
    label: 'Svelte',
    packageName: '@pdanpdan/virtual-scroll-svelte',
    peer: 'svelte ^5',
    stylesheet: null,
    install: 'pnpm add @pdanpdan/virtual-scroll-svelte',
    intro: 'Svelte uses the engine through the <code>VirtualScroll</code> component and the <code>createVirtualScrollStore</code> store.',
    quickStart: {
      lang: 'svelte',
      code: "<script lang=\"ts\">\n  import { VirtualScroll } from '@pdanpdan/virtual-scroll-svelte';\n  import type { VirtualScrollProps } from '@pdanpdan/virtual-scroll-svelte';\n\n  type Item = { id: number; label: string };\n  const items: Item[] = Array.from({ length: 10_000 }, (_, i) => ({ id: i, label: `Item ${ i }` }));\n  const config: VirtualScrollProps<Item> = { items, itemSize: 50 };\n</script>\n\n<VirtualScroll props={config} className=\"list\">\n  {#snippet item({ item })}\n    <div>{item.item?.label}</div>\n  {/snippet}\n</VirtualScroll>\n\n<style>\n  .list { block-size: 384px; }\n</style>",
    },
    usage: [
      {
        title: 'Component',
        description: 'Pass the shared engine configuration in the <code>props</code> object and render with snippets.',
        lang: 'svelte',
        code: "<script lang=\"ts\">\n  import { VirtualScroll } from '@pdanpdan/virtual-scroll-svelte';\n  const config = { items, itemSize: 48 };\n</script>\n\n<VirtualScroll props={config} className=\"list\">\n  {#snippet item({ item })}\n    <div>{item.item?.label}</div>\n  {/snippet}\n</VirtualScroll>\n\n<style>\n  .list { block-size: 400px; }\n</style>",
        bullets: [
          'No stylesheet import is required; layout uses inline styles and scrollbar/table rules are injected at runtime as <code>&lt;style&gt;</code> tags. Size the component host itself.',
          'The <code>VirtualScroll</code> <code>item</code> snippet receives the rendered entry as <code>item</code> (data at <code>item.item</code>), <code>index</code>, <code>slotProps</code>, <code>isActive</code>, and <code>columnRange</code>, <code>getColumnWidth</code> and <code>columnGap</code> (always passed; used in grid mode).',
          'Callbacks are props: <code>onScroll</code>, <code>onVisibleRangeChange</code>, <code>onLoad</code> and <code>onItemActivate</code>.',
        ],
        tone: 'compiled',
      },
      {
        title: 'Headless Store',
        description: 'A Svelte store plus adapter wiring; subscribe with <code>$scroll</code>.',
        lang: 'svelte',
        code: "<script lang=\"ts\">\n  import { onMount } from 'svelte';\n  import { createVirtualScrollStore } from '@pdanpdan/virtual-scroll-svelte';\n\n  let host = $state<HTMLDivElement>();\n  const config = () => ({ items, itemSize: 48, container: host, hostRef: host });\n  const scroll = createVirtualScrollStore({ props: config });\n  $effect.pre(() => scroll.setProps(config()));\n\n  onMount(() => {\n    scroll.mount();\n    return () => scroll.destroy();\n  });\n</script>",
        bullets: [
          'Always runs RTL and coordinate scaling and updates with Svelte&#39;s reactivity.',
          'Exposes <code>subscribe</code>, <code>getSnapshot</code>, <code>setProps</code>, <code>mount</code>, <code>destroy</code> and <code>engine</code>.',
          'Call <code>mount()</code> on component mount and <code>destroy()</code> on teardown.',
        ],
        tone: 'headless',
      },
      {
        title: 'Table & Masonry',
        description: 'Dedicated components with Svelte snippets for table rows and masonry cards.',
        lang: 'svelte',
        code: "<script lang=\"ts\">\n  import { VirtualScrollMasonry, VirtualScrollTable } from '@pdanpdan/virtual-scroll-svelte';\n\n  type Item = { id: number; label: string };\n  const items: Item[] = Array.from({ length: 500 }, (_, i) => ({ id: i, label: `Item ${ i }` }));\n  const cards = items;\n</script>\n\n<div class=\"list\">\n  <VirtualScrollTable props={{ items, itemSize: 40, flowTable: true, autoSizeColumns: true, virtualScrollbar: true }}>\n    {#snippet header()}\n      <tr><th>#</th><th>Name</th></tr>\n    {/snippet}\n    {#snippet item({ item, index })}\n      <td>{index + 1}</td>\n      <td>{item?.label}</td>\n    {/snippet}\n  </VirtualScrollTable>\n</div>\n\n<div class=\"list\">\n  <VirtualScrollMasonry props={{ items: cards, itemHeight: (item, index) => 80 + (index % 4) * 30, targetColumnWidth: 240 }}>\n    {#snippet item({ item, height })}\n      <div style=\"block-size: {height}px\">{item?.label}</div>\n    {/snippet}\n  </VirtualScrollMasonry>\n</div>\n\n<style>\n  .list { block-size: 400px; }\n</style>",
        bullets: [
          'Use <code>flowTable</code> with <code>autoSizeColumns</code> or <code>columnWidths</code> for table flow.',
          'Use <code>itemHeight</code> + <code>targetColumnWidth</code> for masonry; cards receive the resolved <code>height</code>.',
          '<code>VirtualScrollTable</code> accepts <code>item</code>, <code>header</code>, <code>footer</code>, <code>loading</code> and <code>scrollbar</code> snippets; <code>VirtualScrollMasonry</code> accepts only <code>item</code> and <code>scrollbar</code>.',
        ],
        tone: 'source',
      },
      {
        title: 'Styles & Source Entries',
        description: 'No stylesheet import is required: layout uses inline styles, scrollbar/table rules are injected at runtime as <code>&lt;style&gt;</code> tags, and raw <code>.svelte</code> components are exported.',
        lang: 'ts',
        code: "import { VirtualScroll } from '@pdanpdan/virtual-scroll-svelte';\n// Raw Svelte source entries:\n// import VirtualScroll from '@pdanpdan/virtual-scroll-svelte/VirtualScroll.svelte';",
        bullets: [
          '<code>svelte</code> 5 or newer is a peer dependency.',
          'The <code>./source</code> entry exposes the TypeScript source.',
          'See the <a href="/virtual-scroll/llms-svelte.txt" target="_blank" rel="noopener" class="link link-secondary">Svelte quick reference</a> for the full prop and callback list.',
        ],
        tone: 'cdn',
      },
    ],
    component: {
      heading: 'VirtualScroll Component (Svelte)',
      label: 'VirtualScroll',
      description: 'The Svelte component takes the shared engine configuration through the <code>props</code> object and renders rows through its <code>item</code> snippet. It wires keyboard navigation, sticky chrome, loading, snapping, infinite loading and prepend restoration.',
      note: 'Svelte uses a <code>props</code> object, snippets for content and callback props for notifications. The list <code>item</code> snippet receives the rendered entry as <code>item</code> with the data item at <code>item.item</code>; table and masonry item snippets receive the data item directly.',
    },
    render: {
      heading: 'Snippets & Rendering Surfaces',
      description: 'Svelte components render item content and chrome through snippets.',
      surfaces: [
        {
          title: 'VirtualScroll item snippet',
          description: 'Renders one list row. The snippet receives <code>item</code> (the rendered entry, with the data item at <code>item.item</code>), <code>index</code>, <code>slotProps</code>, <code>isActive</code>, and <code>columnRange</code>, <code>getColumnWidth</code> and <code>columnGap</code> (always passed; used in grid mode).',
        },
        {
          title: 'VirtualScrollTable / VirtualScrollMasonry item snippet',
          description: 'The <code>item</code> snippet receives the data item directly as <code>item</code>. The table also passes <code>index</code>, <code>slotProps</code> and <code>isActive</code>; masonry passes <code>index</code>, <code>column</code>, <code>x</code>, <code>y</code>, <code>width</code> and <code>height</code>.',
        },
        {
          title: 'header / footer snippets',
          description: 'Named snippets on <code>VirtualScroll</code> and <code>VirtualScrollTable</code> rendered above or below the virtualized items; combine with <code>stickyHeader</code> / <code>stickyFooter</code>. <code>VirtualScroll</code> also accepts <code>headerContent</code> and <code>footerContent</code> value props.',
        },
        {
          title: 'loading snippet / loadingContent',
          description: 'Both <code>VirtualScroll</code> and <code>VirtualScrollTable</code> render loading content through the <code>loading</code> snippet while <code>loading</code> is true; <code>VirtualScroll</code> also accepts the <code>loadingContent</code> prop.',
        },
        {
          title: 'scrollbar snippet',
          description: '<code>VirtualScrollTable</code> and <code>VirtualScrollMasonry</code> support a <code>scrollbar</code> snippet with the scrollbar geometry; <code>VirtualScrollbar</code> is the standalone one-axis component.',
        },
      ],
      example: {
        lang: 'svelte',
        code: "import { VirtualScroll } from '@pdanpdan/virtual-scroll-svelte';\n\n<VirtualScroll props={{ items, itemSize: 48 }}>\n  {#snippet item({ item, index })}\n    <div>{index}: {item.item?.label}</div>\n  {/snippet}\n</VirtualScroll>",
      },
    },
    events: {
      available: true,
      columnLabel: 'Prop',
      names: {
        scroll: 'onScroll',
        load: 'onLoad',
        itemActivate: 'onItemActivate',
        visibleRangeChange: 'onVisibleRangeChange',
      },
      note: 'All components use callback props. <code>VirtualScroll</code> and <code>VirtualScrollTable</code> accept <code>onScroll</code>, <code>onVisibleRangeChange</code>, <code>onLoad</code> and <code>onItemActivate</code>; <code>VirtualScrollMasonry</code> accepts <code>onScroll</code>. Callbacks receive <code>(details)</code>, <code>(range)</code>, <code>(direction, details)</code> and <code>(index, item)</code>.',
    },
    extensions: {
      heading: 'Usage with Store',
      description: 'When using the low-level <code>createVirtualScrollStore</code>:',
      lang: 'svelte',
      code: "import { createVirtualScrollStore, useRtlExtension, useSnappingExtension } from '@pdanpdan/virtual-scroll-svelte';\n\nconst scroll = createVirtualScrollStore({\n  props: () => ({ items, itemSize: 48 }),\n  extensions: [useRtlExtension(), useSnappingExtension()],\n});",
      wiring: 'Pass extensions in the <code>extensions</code> option of <code>createVirtualScrollStore</code>, or append to the built-in set with the <code>VirtualScroll</code> <code>extensions</code> prop. List and table components already include RTL, coordinate scaling, snapping, sticky, infinite-loading and prepend-restoration; the store always runs RTL and coordinate scaling.',
    },
    headless: {
      heading: 'Headless Store',
      name: 'createVirtualScrollStore',
      kind: 'store',
      description: 'Creates a Svelte store backed by the framework-independent engine.',
      lang: 'svelte',
      code: "<script lang=\"ts\">\n  import { onMount } from 'svelte';\n  import { createVirtualScrollStore } from '@pdanpdan/virtual-scroll-svelte';\n\n  let host = $state<HTMLDivElement>();\n  const config = () => ({ items, itemSize: 48, container: host, hostRef: host });\n  const scroll = createVirtualScrollStore({ props: config });\n  $effect.pre(() => scroll.setProps(config()));\n\n  onMount(() => {\n    scroll.mount();\n    return () => scroll.destroy();\n  });\n</script>\n\n<div bind:this={host} style=\"block-size: 400px; overflow: auto\">\n  <div style=\"position: relative; block-size: {$scroll.renderedVirtualHeight}px\">\n    {#each $scroll.renderedItems as item (item.index)}\n      <div style=\"position: absolute; inset-block-start: 0; inset-inline-start: 0; inline-size: 100%; transform: translateY({item.offset.y}px)\">{item.item?.label}</div>\n    {/each}\n  </div>\n</div>",
      notes: [
        'Always runs RTL and coordinate scaling and updates with Svelte&#39;s reactivity.',
        'Exposes <code>subscribe</code>, <code>getSnapshot</code>, <code>setProps</code>, <code>mount</code>, <code>destroy</code> and <code>engine</code>.',
        'Call <code>mount()</code> on component mount and <code>destroy()</code> on teardown when using the store directly.',
      ],
    },
    methods: {
      intro: 'Detailed reference for the shared engine methods. They are exposed on the engine returned by <code>createVirtualScrollStore</code> (<code>scroll.engine</code>); the Svelte components are controlled through props. Component-level helpers such as <code>remeasureItem</code>, the ARIA getters, <code>setActiveIndex</code> and <code>handleItemActivate</code> live on the component/controller layer, not on the store engine. Helpers badged <code>core/internal</code> come from the internal engine layer (<code>@pdanpdan/virtual-scroll-core/internal</code>, no compatibility guarantee).',
      badgeMain: 'store.engine',
      badgeInternal: 'core/internal',
    },
    internalEntry: '@pdanpdan/virtual-scroll-core/internal',
    llms: '/virtual-scroll/llms-svelte.txt',
  },
  angular: {
    id: 'angular',
    label: 'Angular',
    packageName: '@pdanpdan/virtual-scroll-angular',
    peer: '@angular/core, @angular/common >=19',
    stylesheet: null,
    install: 'pnpm add @pdanpdan/virtual-scroll-angular',
    intro: 'Angular uses the engine through standalone <code>VirtualScrollComponent</code> components and the signal-backed <code>injectVirtualScroll</code> / <code>createVirtualScrollStore</code>.',
    quickStart: {
      lang: 'ts',
      code: "import { Component } from '@angular/core';\nimport { VirtualScrollComponent } from '@pdanpdan/virtual-scroll-angular';\n\n@Component({\n  selector: 'app-demo',\n  standalone: true,\n  imports: [VirtualScrollComponent],\n  template: `\n    <virtual-scroll [props]=\"config\" className=\"list\">\n      <ng-template #item let-item>{{ item?.label }}</ng-template>\n    </virtual-scroll>\n  `,\n  styles: ['.list { block-size: 384px; }'],\n})\nexport class DemoComponent {\n  readonly items = Array.from({ length: 10_000 }, (_, i) => ({ id: i, label: `Item ${ i }` }));\n  readonly config = { items: this.items, itemSize: 50 };\n}",
    },
    usage: [
      {
        title: 'Standalone Components',
        description: 'Components take the shared configuration through <code>[props]</code> and render with <code>ng-template</code>.',
        lang: 'ts',
        code: "import { Component } from '@angular/core';\nimport { VirtualScrollComponent } from '@pdanpdan/virtual-scroll-angular';\n\n@Component({\n  imports: [VirtualScrollComponent],\n  template: `\n    <virtual-scroll [props]=\"config\" className=\"list\">\n      <ng-template #item let-item>{{ item?.label }}</ng-template>\n    </virtual-scroll>\n  `,\n  styles: ['.list { block-size: 400px; }'],\n})\nexport class DemoComponent {}",
        bullets: [
          'No stylesheet import is required: layout uses inline styles and scrollbar/table rules are injected at runtime as <code>&lt;style&gt;</code> tags. Use the <code>className</code> and <code>wrapperClassName</code> inputs and size the host.',
          'Content template context exposes <code>$implicit</code>/<code>item</code> (the data item), <code>index</code>, <code>slot</code>, <code>isActive</code>, and <code>columnRange</code>, <code>getColumnWidth</code> and <code>columnGap</code> (always passed; used in grid mode).',
          'Outputs are <code>(scroll)</code>, <code>(visibleRangeChange)</code>, <code>(load)</code> and <code>(itemActivate)</code>.',
        ],
        tone: 'compiled',
      },
      {
        title: 'Signals Store',
        description: 'Injection-context signal store with automatic teardown.',
        lang: 'ts',
        code: "import { Component, effect, ElementRef, viewChild } from '@angular/core';\nimport { injectVirtualScroll } from '@pdanpdan/virtual-scroll-angular';\n\n@Component({\n  standalone: true,\n  template: `\n    <div #host style=\"block-size: 400px; overflow: auto\">\n      <div style=\"position: relative\" [style.block-size.px]=\"scroll.snapshot().renderedVirtualHeight\">\n        @for (item of scroll.snapshot().renderedItems; track item.index) {\n          <div style=\"position: absolute; inset-block-start: 0; inset-inline-start: 0; inline-size: 100%\" [style.transform]=\"'translateY(' + item.offset.y + 'px)'\">{{ item.item?.label }}</div>\n        }\n      </div>\n    </div>\n  `,\n})\nexport class DemoComponent {\n  readonly items = Array.from({ length: 10_000 }, (_, i) => ({ id: i, label: `Item ${ i }` }));\n  readonly host = viewChild<ElementRef<HTMLDivElement>>('host');\n  readonly config = () => ({ items: this.items, itemSize: 48, container: this.host()?.nativeElement, hostRef: this.host()?.nativeElement });\n  readonly scroll = injectVirtualScroll({ props: this.config });\n\n  constructor() {\n    effect(() => this.scroll.setProps(this.config()));\n  }\n}",
        bullets: [
          'Mounts automatically and destroys with the component via <code>DestroyRef</code>; <code>injectVirtualScroll</code> must run in an injection context.',
          'Use <code>createVirtualScrollStore</code> outside an injection context; call <code>destroy()</code> manually.',
          'Extensions use the <code>extensions</code> option; the store always runs RTL and coordinate scaling.',
        ],
        tone: 'headless',
      },
      {
        title: 'Table & Masonry',
        description: 'Standalone table and masonry components.',
        lang: 'ts',
        code: "import { Component } from '@angular/core';\nimport { VirtualScrollMasonryComponent, VirtualScrollTableComponent } from '@pdanpdan/virtual-scroll-angular';\n\ntype Item = { id: number; label: string };\n\n@Component({\n  standalone: true,\n  imports: [VirtualScrollTableComponent, VirtualScrollMasonryComponent],\n  template: `\n    <div class=\"list\">\n      <virtual-scroll-table [props]=\"{ items, itemSize: 40, flowTable: true, autoSizeColumns: true }\">\n        <ng-template #header><tr><th>#</th><th>Name</th></tr></ng-template>\n        <ng-template #item let-item let-index=\"index\">\n          <td>{{ index + 1 }}</td><td>{{ item?.label }}</td>\n        </ng-template>\n      </virtual-scroll-table>\n    </div>\n\n    <div class=\"list\">\n      <virtual-scroll-masonry [props]=\"{ items: cards, itemHeight: (item, index) => 80 + (index % 4) * 30, targetColumnWidth: 240 }\">\n        <ng-template #item let-item let-height=\"height\">\n          <div [style.block-size.px]=\"height\">{{ item?.label }}</div>\n        </ng-template>\n      </virtual-scroll-masonry>\n    </div>\n  `,\n  styles: ['.list { block-size: 400px; }'],\n})\nexport class DemoComponent {\n  readonly items: Item[] = Array.from({ length: 500 }, (_, i) => ({ id: i, label: `Item ${ i }` }));\n  readonly cards = this.items;\n}",
        bullets: [
          'Use <code>VirtualScrollTableComponent</code> for real table markup; custom tag-name props are not promised on Angular.',
          'Use <code>VirtualScrollMasonryComponent</code> with <code>itemHeight</code> and <code>targetColumnWidth</code>.',
          'Table and masonry support an <code>#scrollbar</code> template; <code>VirtualScrollbarComponent</code> is standalone.',
        ],
        tone: 'source',
      },
      {
        title: 'Styles & Angular Notes',
        description: 'No stylesheet import is required: layout uses inline styles and scrollbar/table rules are injected at runtime as <code>&lt;style&gt;</code> tags.',
        lang: 'ts',
        code: "import { VirtualScrollComponent } from '@pdanpdan/virtual-scroll-angular';\nimport type { VirtualScrollProps } from '@pdanpdan/virtual-scroll-angular';\n\nconst config: VirtualScrollProps<Item> = { items, itemSize: 48 };",
        bullets: [
          '<code>@angular/core</code> and <code>@angular/common</code> 19 or newer are peers.',
          'Components render <code>div</code> elements and do not honour custom tag-name props; use the table component for table markup.',
          'See the <a href="/virtual-scroll/llms-angular.txt" target="_blank" rel="noopener" class="link link-secondary">Angular quick reference</a> for the full prop and output list.',
        ],
        tone: 'cdn',
      },
    ],
    component: {
      heading: 'VirtualScrollComponent (Angular)',
      label: 'VirtualScrollComponent',
      description: 'The standalone Angular component accepts the shared engine configuration through <code>[props]</code> and renders item content with an <code>ng-template</code>. Selector: <code>&lt;virtual-scroll&gt;</code>.',
      note: 'Angular components render <code>div</code> elements for the scroll container, wrapper, header, footer and items; the custom tag-name props are honoured by Vue, React, Solid and Svelte, not by Angular. Use the <code>className</code> and <code>wrapperClassName</code> inputs for container classes, and <code>VirtualScrollTableComponent</code> for real table markup.',
    },
    render: {
      heading: 'Templates & Rendering Surfaces',
      description: 'Angular components render item content and chrome through <code>ng-template</code> content children.',
      surfaces: [
        {
          title: '<ng-template #item>',
          description: 'Renders each row or table row. On list components <code>$implicit</code>/<code>item</code> is the data item; on <code>VirtualScrollTableComponent</code> <code>$implicit</code> is the data item (bound with <code>let-item</code>) while <code>item</code> is the <code>RenderedItem</code> wrapper. Both expose <code>index</code>, <code>slot</code> (<code>ItemSlotProps</code>), <code>isActive</code>, and <code>columnRange</code>, <code>getColumnWidth</code> and <code>columnGap</code> (always passed; used in grid mode). On <code>VirtualScrollMasonryComponent</code> the context exposes <code>item</code>, <code>index</code>, <code>column</code>, <code>x</code>, <code>y</code>, <code>width</code> and <code>height</code>.',
        },
        {
          title: '<ng-template #header> / #footer',
          description: 'On <code>VirtualScrollComponent</code> and <code>VirtualScrollTableComponent</code>: templates rendered above or below the virtualized items; combine with <code>stickyHeader</code> / <code>stickyFooter</code>.',
        },
        {
          title: '<ng-template #loading>',
          description: 'On <code>VirtualScrollComponent</code> and <code>VirtualScrollTableComponent</code>: template rendered in the loading slot while <code>loading</code> is true.',
        },
        {
          title: '<ng-template #scrollbar>',
          description: 'Custom scrollbar template on the table and masonry components; <code>VirtualScrollbarComponent</code> is the standalone one-axis component.',
        },
      ],
      example: {
        lang: 'ts',
        code: '<virtual-scroll [props]="{ items, itemSize: 48 }">\n  <ng-template #item let-item let-index="index" let-slot="slot">\n    <div>{{ index }}: {{ item?.label }}</div>\n  </ng-template>\n</virtual-scroll>',
      },
    },
    events: {
      available: true,
      columnLabel: 'Output',
      names: {
        scroll: '(scroll)',
        load: '(load)',
        itemActivate: '(itemActivate)',
        visibleRangeChange: '(visibleRangeChange)',
      },
    },
    extensions: {
      heading: 'Usage with Store',
      description: 'When using the low-level <code>createVirtualScrollStore</code> or <code>injectVirtualScroll</code>:',
      lang: 'ts',
      code: "import { injectVirtualScroll, useRtlExtension, useSnappingExtension } from '@pdanpdan/virtual-scroll-angular';\n\nexport class DemoComponent {\n  readonly scroll = injectVirtualScroll({\n    props: this.config,\n    extensions: [useRtlExtension(), useSnappingExtension()],\n  });\n}",
      wiring: 'Pass extensions in the <code>extensions</code> option of <code>injectVirtualScroll</code>/<code>createVirtualScrollStore</code>, or append to the built-in set with the <code>VirtualScrollComponent</code> <code>[extensions]</code> input. List and table components already include RTL, coordinate scaling, snapping, sticky, infinite-loading and prepend-restoration; the store always runs RTL and coordinate scaling.',
    },
    headless: {
      heading: 'Signals Store',
      name: 'injectVirtualScroll',
      kind: 'signal store',
      description: 'Creates a signal-backed snapshot store; <code>injectVirtualScroll</code> adds injection-context teardown.',
      lang: 'ts',
      code: "import { Component, effect, ElementRef, viewChild } from '@angular/core';\nimport { injectVirtualScroll } from '@pdanpdan/virtual-scroll-angular';\n\n@Component({\n  standalone: true,\n  template: `\n    <div #host style=\"block-size: 400px; overflow: auto\">\n      <div style=\"position: relative\" [style.block-size.px]=\"scroll.snapshot().renderedVirtualHeight\">\n        @for (item of scroll.snapshot().renderedItems; track item.index) {\n          <div style=\"position: absolute; inset-block-start: 0; inset-inline-start: 0; inline-size: 100%\" [style.transform]=\"'translateY(' + item.offset.y + 'px)'\">{{ item.item?.label }}</div>\n        }\n      </div>\n    </div>\n  `,\n})\nexport class DemoComponent {\n  readonly items = Array.from({ length: 10_000 }, (_, i) => ({ id: i, label: `Item ${ i }` }));\n  readonly host = viewChild<ElementRef<HTMLDivElement>>('host');\n  readonly config = () => ({ items: this.items, itemSize: 48, container: this.host()?.nativeElement, hostRef: this.host()?.nativeElement });\n  readonly scroll = injectVirtualScroll({ props: this.config });\n\n  constructor() {\n    effect(() => this.scroll.setProps(this.config()));\n  }\n}",
      notes: [
        '<code>injectVirtualScroll</code> must run in an injection context; it mounts automatically and destroys with the component via <code>DestroyRef</code>.',
        'Use <code>createVirtualScrollStore</code> outside an injection context and call <code>destroy()</code> manually; it exposes <code>snapshot</code>, <code>engine</code>, <code>setProps</code>, <code>mount</code> and <code>destroy</code>.',
        'Extensions are passed in the <code>extensions</code> option; the store always runs RTL and coordinate scaling.',
      ],
    },
    methods: {
      intro: 'Detailed reference for the shared engine methods. They are available on <code>store.engine</code> and on the component <code>controller</code> for imperative actions; the badge names the owning API. Component-level helpers such as <code>remeasureItem</code>, the ARIA getters, <code>setActiveIndex</code> and <code>handleItemActivate</code> belong to the component/controller surface. Helpers badged <code>core/internal</code> come from the internal engine layer (<code>@pdanpdan/virtual-scroll-core/internal</code>, no compatibility guarantee).',
      badgeMain: 'store.engine',
      badgeInternal: 'core/internal',
    },
    internalEntry: '@pdanpdan/virtual-scroll-core/internal',
    llms: '/virtual-scroll/llms-angular.txt',
  },
  core: {
    id: 'core',
    label: 'Core / TS',
    packageName: '@pdanpdan/virtual-scroll-core',
    peer: 'none',
    stylesheet: null,
    install: 'pnpm add @pdanpdan/virtual-scroll-core',
    intro: 'Use <code>@pdanpdan/virtual-scroll-core</code> directly from TypeScript or as the base for a custom adapter. It renders nothing; your code renders the container, wrapper and items.',
    quickStart: {
      lang: 'ts',
      code: "import { createVirtualScroll } from '@pdanpdan/virtual-scroll-core';\n\nconst scrollElement = document.querySelector<HTMLElement>('#list')!;\nconst items = Array.from({ length: 10_000 }, (_, i) => ({ id: i, label: `Item ${ i }` }));\n\nconst engine = createVirtualScroll({\n  items,\n  itemSize: 50,\n  container: scrollElement,\n  hostRef: scrollElement,\n});\n\nengine.subscribe(() => {\n  const { renderedItems } = engine.getSnapshot();\n  // Draw renderedItems into your own DOM inside the scroll container.\n});\n\nengine.mount();",
    },
    usage: [
      {
        title: 'Engine',
        description: 'Create a headless engine with shared props, mount it and subscribe to snapshots.',
        lang: 'ts',
        code: "import { createVirtualScroll } from '@pdanpdan/virtual-scroll-core';\n\nconst engine = createVirtualScroll({\n  items,\n  itemSize: 40,\n  container: scrollElement,\n  hostRef: scrollElement,\n});\n\nengine.subscribe(() => {\n  const { renderedItems } = engine.getSnapshot();\n  // Update your DOM with renderedItems.\n});\nengine.mount();",
        bullets: [
          'No runtime dependencies and no DOM rendering.',
          '<code>getSnapshot()</code> returns the rendered window, dimensions and scroll state; stable between changes.',
          '<code>updateProps(next)</code> pushes changes; <code>unmount()</code> cleans up.',
        ],
        tone: 'compiled',
      },
      {
        title: 'Rendering the DOM',
        description: 'Build a render model for matching styles and ARIA attributes, or paint the snapshot yourself.',
        lang: 'ts',
        code: "import { createRenderModel, createVirtualScroll } from '@pdanpdan/virtual-scroll-core';\n\nconst props = { items, itemSize: 48, container: scrollElement, hostRef: scrollElement };\nconst engine = createVirtualScroll(props);\nconst snapshot = engine.getSnapshot();\n\nconst model = createRenderModel({\n  props,\n  renderedItems: snapshot.renderedItems,\n  renderedVirtualWidth: snapshot.renderedVirtualWidth,\n  renderedVirtualHeight: snapshot.renderedVirtualHeight,\n  isHydrated: snapshot.isHydrated,\n  isRtl: snapshot.isRtl,\n  scrollDetails: snapshot.scrollDetails,\n});",
        bullets: [
          '<code>createRenderModel</code> returns container, wrapper and item styles plus ARIA attributes.',
          'Use <code>snapshot.renderedItems</code> and the rendered dimensions to size and position the wrapper.',
          'Item positioning CSS is yours: add <code>position: absolute; inset-block-start: 0; inset-inline-start: 0</code> to rendered items for transform-based lists (Vue supplies this rule in its stylesheet; React, Solid, Svelte and Angular apply it inline). Table-flow rows are the exception.',
          'The core controllers implement the same layout and ARIA contract for the Vue, React, Solid, Svelte and Angular adapters.',
          '<a href="/virtual-scroll/essential-vanilla-core/" class="link link-primary">Live Core / Vanilla TS example</a>',
        ],
        tone: 'source',
      },
      {
        title: 'Extensions & Cleanup',
        description: 'Pass built-in extensions when you need RTL, snapping, sticky items, infinite loading or scroll restoration.',
        lang: 'ts',
        code: "import { createVirtualScroll, useRtlExtension, useSnappingExtension } from '@pdanpdan/virtual-scroll-core';\n\nconst engine = createVirtualScroll(props, [\n  useRtlExtension(),\n  useSnappingExtension(),\n]);\n\nengine.mount();\n// On teardown: engine.unmount();",
        bullets: [
          'Extensions are passed as the second argument and fixed for the engine lifetime.',
          'The core does not add built-in extensions automatically; adapters wire their own defaults.',
          'Call <code>unmount()</code> when the view is destroyed.',
        ],
        tone: 'cdn',
      },
    ],
    component: {
      heading: 'VirtualScroll Configuration (engine)',
      label: 'createVirtualScroll',
      description: 'The engine has no component wrapper: pass the shared <code>VirtualScrollProps</code> object to <code>createVirtualScroll</code>. The tables below document the shared configuration fields; component-only fields are noted below.',
      note: 'The core package renders nothing. Tag-name props and convenience props such as <code>stickyHeader</code>/<code>stickyFooter</code> and <code>virtualScrollbar</code> are supplied by adapter components; core callers set <code>stickyStart</code>/<code>stickyEnd</code> and render their own wrapper and scrollbars.',
    },
    render: {
      heading: 'Rendering Surface',
      description: 'The core exposes snapshot data and render helpers; your code owns the actual DOM.',
      surfaces: [
        {
          title: 'engine.getSnapshot()',
          description: 'Returns the rendered window, rendered dimensions, scroll details, column range, coordinate scale and offsets. Subscribe with <code>engine.subscribe(listener)</code> to re-render when it changes.',
        },
        {
          title: 'createRenderModel()',
          description: 'Builds the shared container, wrapper and item styles plus ARIA attributes from the snapshot and props, matching what the adapter components render.',
        },
        {
          title: 'Controllers (custom adapters)',
          description: 'For custom adapters, <code>createVirtualScrollList</code>, <code>createVirtualScrollTable</code> and <code>createVirtualScrollMasonryComponent</code> from <code>@pdanpdan/virtual-scroll-core/internal</code> manage DOM refs, keyboard, inertia, scrollbars and snapshots.',
        },
        {
          title: 'Extensions',
          description: 'Pass extension objects as the second argument to <code>createVirtualScroll</code>. Built-in factories are exported from the package root.',
        },
      ],
      example: {
        lang: 'ts',
        code: "import { createRenderModel, createVirtualScroll } from '@pdanpdan/virtual-scroll-core';\n\nconst props = { items, itemSize: 48, container: scrollElement, hostRef: scrollElement };\nconst engine = createVirtualScroll(props);\n\nengine.subscribe(() => {\n  const snapshot = engine.getSnapshot();\n  const model = createRenderModel({\n    props,\n    renderedItems: snapshot.renderedItems,\n    renderedVirtualWidth: snapshot.renderedVirtualWidth,\n    renderedVirtualHeight: snapshot.renderedVirtualHeight,\n    isHydrated: snapshot.isHydrated,\n    isRtl: snapshot.isRtl,\n    scrollDetails: snapshot.scrollDetails,\n  });\n  // Apply model.containerStyle / wrapperStyle / getItemStyle / getItemAttrs to your DOM.\n});\nengine.mount();",
      },
    },
    events: {
      available: false,
      columnLabel: 'Notification',
      names: {
        scroll: 'subscribe()',
        load: 'subscribe() / loadDistance',
        itemActivate: 'handleItemActivate()',
        visibleRangeChange: 'subscribe()',
      },
      note: 'The engine has no component event emitter. Subscribe with <code>engine.subscribe(listener)</code> and read the snapshot on each change (<code>scrollDetails</code>, <code>renderedItems</code>, <code>columnRange</code>); extensions receive <code>onScroll</code>/<code>onScrollEnd</code> hooks.',
    },
    extensions: {
      heading: 'Usage with Engine',
      description: 'Pass extension factories as the second argument to <code>createVirtualScroll</code>:',
      lang: 'ts',
      code: "import { createVirtualScroll, useRtlExtension, useSnappingExtension } from '@pdanpdan/virtual-scroll-core';\n\nconst engine = createVirtualScroll(props, [\n  useRtlExtension(),\n  useSnappingExtension(),\n]);",
      wiring: 'Pass them as the second argument of <code>createVirtualScroll(props, extensions)</code>. The engine does not add built-in extensions automatically; adapters wire their own defaults around it.',
    },
    headless: {
      heading: 'Engine',
      name: 'createVirtualScroll',
      kind: 'engine',
      description: 'The framework-independent engine for vanilla TypeScript or custom DOM rendering.',
      lang: 'ts',
      code: "import { createVirtualScroll } from '@pdanpdan/virtual-scroll-core';\n\nconst engine = createVirtualScroll({\n  items,\n  itemSize: 48,\n  container: scrollElement,\n  hostRef: scrollElement,\n});\n\nconst unsubscribe = engine.subscribe(() => {\n  const snapshot = engine.getSnapshot();\n  // Update your DOM with snapshot.renderedItems.\n});\n\nengine.mount();\n// Later: unsubscribe(); engine.unmount();",
      notes: [
        '<code>engine.updateProps(next)</code> pushes new props; <code>getSnapshot()</code> returns the current state and is stable between changes.',
        '<code>engine.subscribe(listener)</code> returns an unsubscribe function; call <code>unmount()</code> to clean up.',
        'Use <code>createRenderModel</code> to apply shared layout styles and ARIA attributes to your markup.',
        'Extensions are passed as the second argument; built-in extension factories are exported from the package root.',
      ],
    },
    methods: {
      intro: 'Detailed reference for the shared engine methods available on the object returned by <code>createVirtualScroll</code>. Helpers badged <code>core/internal</code> come from the internal engine layer (<code>@pdanpdan/virtual-scroll-core/internal</code>, no compatibility guarantee).',
      badgeMain: 'engine',
      badgeInternal: 'core/internal',
    },
    internalEntry: '@pdanpdan/virtual-scroll-core/internal',
    llms: '/virtual-scroll/llms-core.txt',
  },
};

export const FRAMEWORK_SCROLLBAR_EXAMPLES: Record<Exclude<FrameworkTabId, 'core'>, {
  lang: string;
  code: string;
  callback: string;
}> = {
  vue: {
    lang: 'vue',
    callback: 'scroll-to-offset',
    code: "import { VirtualScrollbar } from '@pdanpdan/virtual-scroll-vue';\nimport { ref } from 'vue';\n\nconst scrollY = ref(0);\n\n<template>\n  <VirtualScrollbar\n    axis=\"vertical\"\n    :total-size=\"10000\"\n    :viewport-size=\"400\"\n    :position=\"scrollY\"\n    @scroll-to-offset=\"value => scrollY = value\"\n  />\n</template>",
  },
  react: {
    lang: 'tsx',
    callback: 'scrollToOffset',
    code: "import { useState } from 'react';\nimport { VirtualScrollbar } from '@pdanpdan/virtual-scroll-react';\n\nconst [scrollY, setScrollY] = useState(0);\n\n<VirtualScrollbar\n  axis=\"vertical\"\n  totalSize={10000}\n  viewportSize={400}\n  position={scrollY}\n  scrollToOffset={(value) => setScrollY(value)}\n/>",
  },
  solid: {
    lang: 'tsx',
    callback: 'scrollToOffset',
    code: "import { createSignal } from 'solid-js';\nimport { VirtualScrollbar } from '@pdanpdan/virtual-scroll-solid';\n\nconst [scrollY, setScrollY] = createSignal(0);\n\n<VirtualScrollbar\n  axis=\"vertical\"\n  totalSize={10000}\n  viewportSize={400}\n  position={scrollY()}\n  scrollToOffset={(value) => setScrollY(value)}\n/>",
  },
  svelte: {
    lang: 'svelte',
    callback: 'scrollToOffset',
    code: "<script lang=\"ts\">\n  import { VirtualScrollbar } from '@pdanpdan/virtual-scroll-svelte';\n  let scrollY = $state(0);\n</script>\n\n<VirtualScrollbar\n  axis=\"vertical\"\n  totalSize={10000}\n  viewportSize={400}\n  position={scrollY}\n  scrollToOffset={(value) => scrollY = value}\n/>",
  },
  angular: {
    lang: 'ts',
    callback: 'scrollToOffset',
    code: '<virtual-scrollbar\n  axis="vertical"\n  [totalSize]="10000"\n  [viewportSize]="400"\n  [position]="scrollY"\n  [scrollToOffset]="onScrollToOffset"\n></virtual-scrollbar>',
  },
};

export function extensionCustomExample(
  framework: FrameworkTabId,
  factory: string,
  statement: string,
  variableName: string,
  after = '',
): string {
  const docs = FRAMEWORK_DOCS[ framework ];
  if (framework === 'vue' || framework === 'react') {
    const wiring = `const vs = useVirtualScroll(props, [\n  ${ variableName },\n]);`;
    return `import { ${ factory }, useVirtualScroll } from '${ docs.packageName }';\n\n${ statement }\n\n${ wiring }${ after
      ? `\n\n${ after }`
      : '' }`;
  }
  if (framework === 'solid') {
    const wiring = `const vs = createVirtualScroll(() => props, [\n  ${ variableName },\n]);`;
    return `import { createVirtualScroll, ${ factory } } from '${ docs.packageName }';\n\n${ statement }\n\n${ wiring }${ after
      ? `\n\n${ after }`
      : '' }`;
  }
  if (framework === 'svelte' || framework === 'angular') {
    const wiring = `const scroll = createVirtualScrollStore({\n  props,\n  extensions: [${ variableName }],\n});`;
    return `import { createVirtualScrollStore, ${ factory } } from '${ docs.packageName }';\n\n${ statement }\n\n${ wiring }${ after
      ? `\n\n${ after }`
      : '' }`;
  }
  const wiring = `const engine = createVirtualScroll(props, [\n  ${ variableName },\n]);`;
  return `import { createVirtualScroll, ${ factory } } from '${ docs.packageName }';\n\n${ statement }\n\n${ wiring }${ after
    ? `\n\n${ after }`
    : '' }`;
}

export function extensionExample(framework: FrameworkTabId, factory: string): string {
  const docs = FRAMEWORK_DOCS[ framework ];
  if (framework === 'vue' || framework === 'react') {
    return `import { ${ factory }, useVirtualScroll } from '${ docs.packageName }';\n\nconst vs = useVirtualScroll(props, [\n  ${ factory }(),\n]);`;
  }
  if (framework === 'solid') {
    return `import { createVirtualScroll, ${ factory } } from '${ docs.packageName }';\n\nconst vs = createVirtualScroll(() => props, [\n  ${ factory }(),\n]);`;
  }
  if (framework === 'svelte' || framework === 'angular') {
    return `import { createVirtualScrollStore, ${ factory } } from '${ docs.packageName }';\n\nconst scroll = createVirtualScrollStore({\n  props,\n  extensions: [${ factory }()],\n});`;
  }
  return `import { createVirtualScroll, ${ factory } } from '${ docs.packageName }';\n\nconst engine = createVirtualScroll(props, [\n  ${ factory }(),\n]);`;
}
