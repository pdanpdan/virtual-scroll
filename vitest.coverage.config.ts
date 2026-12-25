import { resolve } from 'node:path';

import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vitest/config';

/**
 * One coverage run over the framework-independent core and the Vue adapter.
 *
 * The Vue suite exercises the engine, sizing, observers and extensions through
 * Vue's reactivity; the core suite covers the built-in reactivity, the default
 * host lifecycle and the shared render model. Coverage thresholds are enforced
 * here so the quality gate fails on a regression.
 */
export default defineConfig({
  plugins: [
    vue(),
  ],
  resolve: {
    alias: {
      '@pdanpdan/virtual-scroll-core/internal': resolve(import.meta.dirname, 'packages/virtual-scroll-core/src/internal.ts'),
      '@pdanpdan/virtual-scroll-core/engine-core': resolve(import.meta.dirname, 'packages/virtual-scroll-core/src/engine-core.ts'),
      '@pdanpdan/virtual-scroll-core/constants': resolve(import.meta.dirname, 'packages/virtual-scroll-core/src/constants.ts'),
      '@pdanpdan/virtual-scroll-core/extensions': resolve(import.meta.dirname, 'packages/virtual-scroll-core/src/extensions/all.ts'),
      '@pdanpdan/virtual-scroll-core/reactivity': resolve(import.meta.dirname, 'packages/virtual-scroll-core/src/reactivity.ts'),
      '@pdanpdan/virtual-scroll-core/reactivity-ambient': resolve(import.meta.dirname, 'packages/virtual-scroll-core/src/reactivity-ambient.ts'),
      '@pdanpdan/virtual-scroll-core/list-engine': resolve(import.meta.dirname, 'packages/virtual-scroll-core/src/list-engine.ts'),
      '@pdanpdan/virtual-scroll-core/list': resolve(import.meta.dirname, 'packages/virtual-scroll-core/src/list.ts'),
      '@pdanpdan/virtual-scroll-vue/list': resolve(import.meta.dirname, 'packages/virtual-scroll-vue/src/list.ts'),
      '@pdanpdan/virtual-scroll-core': resolve(import.meta.dirname, 'packages/virtual-scroll-core/src/index.ts'),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    testTimeout: 10000,
    include: [
      'packages/virtual-scroll-core/tests/**/*.test.ts',
      'packages/virtual-scroll-vue/tests/**/*.test.ts',
    ],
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
      include: [
        'packages/virtual-scroll-core/src/**/*.ts',
        'packages/virtual-scroll-vue/src/**/*.ts',
      ],
      exclude: [
        'packages/virtual-scroll-core/src/index.ts',
        'packages/virtual-scroll-core/src/internal.ts',
        // Adapter-facing component runtimes. They are exercised by the adapter
        // packages' type/build checks, not by the core engine threshold; keeping
        // them out mirrors the adapter packages themselves, which are outside
        // this coverage run.
        'packages/virtual-scroll-core/src/list-controller.ts',
        'packages/virtual-scroll-core/src/table-controller.ts',
        'packages/virtual-scroll-core/src/masonry-controller.ts',
        'packages/virtual-scroll-core/src/controller-shared.ts',
        'packages/virtual-scroll-core/src/default-controllers.ts',
        'packages/virtual-scroll-core/src/table-styles.ts',
        'packages/virtual-scroll-vue/src/index.ts',
        'packages/virtual-scroll-vue/src/internal.ts',
        'packages/virtual-scroll-vue/src/types.ts',
        '**/*.d.ts',
      ],
      thresholds: {
        statements: 100,
        branches: 100,
        functions: 100,
        lines: 100,
      },
    },
  },
});
