import { resolve } from 'node:path';

import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [
    svelte(),
  ],
  resolve: {
    conditions: [ 'browser' ],
    alias: {
      '@pdanpdan/virtual-scroll-core/internal': resolve(import.meta.dirname, '../virtual-scroll-core/src/internal.ts'),
      '@pdanpdan/virtual-scroll-core/engine-core': resolve(import.meta.dirname, '../virtual-scroll-core/src/engine-core.ts'),
      '@pdanpdan/virtual-scroll-core/reactivity': resolve(import.meta.dirname, '../virtual-scroll-core/src/reactivity.ts'),
      '@pdanpdan/virtual-scroll-core/reactivity-ambient': resolve(import.meta.dirname, '../virtual-scroll-core/src/reactivity-ambient.ts'),
      '@pdanpdan/virtual-scroll-core': resolve(import.meta.dirname, '../virtual-scroll-core/src/index.ts'),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    testTimeout: 10000,
    exclude: [ '**/node_modules/**', '**/dist/**' ],
  },
});
