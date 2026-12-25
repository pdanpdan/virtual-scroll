import { resolve } from 'node:path';

import tailwindcss from '@tailwindcss/vite';
import vue from '@vitejs/plugin-vue';
import vike from 'vike/plugin';
import { defineConfig } from 'vite';

import { highlightPlugin } from './lib/highlight.js';

export default defineConfig({
  base: '/virtual-scroll',
  plugins: [
    highlightPlugin(),
    vike(),
    vue({
      include: [ /\.vue$/ ],
    }),
    tailwindcss(),
  ],
  optimizeDeps: {
    // The dependency scanner runs its own Rolldown build and does not see the
    // highlight plugin's `load` hook. Treat the virtual `?highlight` modules
    // as empty during scanning so they do not fail the scan.
    rolldownOptions: {
      plugins: [
        {
          name: 'virtual-scroll:scan-highlight',
          load(id: string) {
            if (!id.endsWith('.highlight.js')) {
              return;
            }
            return { code: 'export default {}', moduleType: 'js' as const };
          },
        },
      ],
    },
  },
  resolve: {
    alias: {
      '#': `${ resolve(import.meta.dirname) }/`,
      // specific subpaths first: string aliases also match `key/...` prefixes
      '@pdanpdan/virtual-scroll-vue/internal': resolve(import.meta.dirname, '../virtual-scroll-vue/src/internal.ts'),
      '@pdanpdan/virtual-scroll-vue/list': resolve(import.meta.dirname, '../virtual-scroll-vue/src/list.ts'),
      '@pdanpdan/virtual-scroll-vue': resolve(import.meta.dirname, '../virtual-scroll-vue/src/index.ts'),
      '@pdanpdan/virtual-scroll-core/internal': resolve(import.meta.dirname, '../virtual-scroll-core/src/internal.ts'),
      '@pdanpdan/virtual-scroll-core/engine-core': resolve(import.meta.dirname, '../virtual-scroll-core/src/engine-core.ts'),
      '@pdanpdan/virtual-scroll-core/constants': resolve(import.meta.dirname, '../virtual-scroll-core/src/constants.ts'),
      '@pdanpdan/virtual-scroll-core/extensions': resolve(import.meta.dirname, '../virtual-scroll-core/src/extensions/all.ts'),
      '@pdanpdan/virtual-scroll-core/reactivity': resolve(import.meta.dirname, '../virtual-scroll-core/src/reactivity.ts'),
      '@pdanpdan/virtual-scroll-core/reactivity-ambient': resolve(import.meta.dirname, '../virtual-scroll-core/src/reactivity-ambient.ts'),
      '@pdanpdan/virtual-scroll-core/list-engine': resolve(import.meta.dirname, '../virtual-scroll-core/src/list-engine.ts'),
      '@pdanpdan/virtual-scroll-core/list': resolve(import.meta.dirname, '../virtual-scroll-core/src/list.ts'),
      '@pdanpdan/virtual-scroll-core': resolve(import.meta.dirname, '../virtual-scroll-core/src/index.ts'),
    },
  },
  build: {
    chunkSizeWarningLimit: 700000,
  },
  server: {
    fs: {
      allow: [ '../..' ],
    },
  },
});
