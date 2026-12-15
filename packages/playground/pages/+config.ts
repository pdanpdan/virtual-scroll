import type { Config } from 'vike/types';

import vikeVue from 'vike-vue/config';

export default {
  ssr: true,
  prerender: true,
  precompress: true,
  trailingSlash: true,

  title: 'Virtual Scroll | framework-agnostic virtual list, grid, table & masonry',
  description: 'One zero-dependency TypeScript engine for virtual lists, grids, real HTML tables and masonry, with adapters for Vue 3, React, Solid, Svelte and Angular. Only the rows near the viewport are in the DOM.',

  extends: [ vikeVue ],
} as Config;
