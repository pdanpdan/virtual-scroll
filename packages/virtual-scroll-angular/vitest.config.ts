import { resolve } from 'node:path';

import ts from 'typescript';
import { defineConfig } from 'vitest/config';

/** Angular decorators are not lowered by Vite's Oxc transform in tests. */
function angularDecorators() {
  return {
    name: 'virtual-scroll-angular-decorators',
    enforce: 'pre' as const,
    transform(code: string, id: string) {
      if (!id.endsWith('.ts') || id.includes('/node_modules/')) {
        return;
      }
      return ts.transpileModule(code, {
        fileName: id,
        compilerOptions: {
          target: ts.ScriptTarget.ES2022,
          module: ts.ModuleKind.ESNext,
          experimentalDecorators: true,
          useDefineForClassFields: false,
          sourceMap: true,
        },
      }).outputText;
    },
  };
}

export default defineConfig({
  plugins: [
    angularDecorators(),
  ],
  resolve: {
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
    setupFiles: [ './tests/setup.ts' ],
    testTimeout: 10000,
    exclude: [ '**/node_modules/**', '**/dist/**' ],
  },
});
