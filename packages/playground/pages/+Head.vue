<script lang="ts" setup>
import { usePageContext } from 'vike-vue/usePageContext';
import { computed } from 'vue';

import { normalizeHref } from '#/lib/url';

const DEFAULT_TITLE = 'Virtual Scroll | framework-agnostic virtual list, grid, table & masonry';
const DEFAULT_DESCRIPTION = 'One zero-dependency TypeScript engine for virtual lists, grids, real HTML tables and masonry, with adapters for Vue 3, React, Solid, Svelte and Angular.';
const SOCIAL_IMAGE_URL = 'https://pdanpdan.github.io/virtual-scroll/og-image.png';

const pageContext = usePageContext();
const themeUrl = normalizeHref('theme.js');
const logoUrl = normalizeHref('logo.svg');

const title = computed(() => (typeof pageContext.config.title === 'string'
  ? pageContext.config.title
  : DEFAULT_TITLE));
const description = computed(() => (typeof pageContext.config.description === 'string'
  ? pageContext.config.description
  : DEFAULT_DESCRIPTION));
</script>

<template>
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)" />
  <meta name="theme-color" content="#1a1a1a" media="(prefers-color-scheme: dark)" />
  <meta http-equiv="content-language" content="en-us" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="https://pdanpdan.github.io/virtual-scroll/" />
  <meta property="og:site_name" content="Virtual Scroll" />
  <meta property="og:title" :content="title" />
  <meta property="og:description" :content="description" />
  <meta property="og:image" :content="SOCIAL_IMAGE_URL" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="Virtual Scroll — framework-agnostic virtual scrolling for Vue, React, Solid, Svelte, Angular and vanilla TypeScript" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" :content="title" />
  <meta name="twitter:description" :content="description" />
  <meta name="twitter:image" :content="SOCIAL_IMAGE_URL" />
  <meta name="twitter:image:alt" content="Virtual Scroll — framework-agnostic virtual scrolling for Vue, React, Solid, Svelte, Angular and vanilla TypeScript" />
  <link rel="icon" type="image/svg+xml" :href="logoUrl" />
  <script :src="themeUrl" />
</template>
