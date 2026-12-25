import { resolve } from 'node:path';

import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [
    vue(),
  ],
  resolve: {
    alias: {
      '@pdanpdan/virtual-scroll-core/internal': resolve(import.meta.dirname, '../virtual-scroll-core/src/internal.ts'),
      '@pdanpdan/virtual-scroll-core/engine-core': resolve(import.meta.dirname, '../virtual-scroll-core/src/engine-core.ts'),
      '@pdanpdan/virtual-scroll-core/constants': resolve(import.meta.dirname, '../virtual-scroll-core/src/constants.ts'),
      '@pdanpdan/virtual-scroll-core/extensions': resolve(import.meta.dirname, '../virtual-scroll-core/src/extensions/all.ts'),
      '@pdanpdan/virtual-scroll-core/reactivity': resolve(import.meta.dirname, '../virtual-scroll-core/src/reactivity.ts'),
      '@pdanpdan/virtual-scroll-core/reactivity-ambient': resolve(import.meta.dirname, '../virtual-scroll-core/src/reactivity-ambient.ts'),
      '@pdanpdan/virtual-scroll-core/list-engine': resolve(import.meta.dirname, '../virtual-scroll-core/src/list-engine.ts'),
      '@pdanpdan/virtual-scroll-core/list': resolve(import.meta.dirname, '../virtual-scroll-core/src/list.ts'),
      '@pdanpdan/virtual-scroll-vue/list': resolve(import.meta.dirname, 'src/list.ts'),
      '@pdanpdan/virtual-scroll-core': resolve(import.meta.dirname, '../virtual-scroll-core/src/index.ts'),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    testTimeout: 10000,
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
    ],
    coverage: {
      provider: 'v8',
      reporter: [
        'text',
        'json',
        'html',
        'json-summary',
        'lcov',
      ],
      include: [ 'src/**' ],
      exclude: [
        'src/index.ts',
        'src/internal.ts',
        'src/**/*.test.ts',
        'src/**/*.d.ts',
      ],
    },
  },
});
