import { resolve } from 'node:path';

import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';

export default defineConfig({
  plugins: [
    dts({
      tsconfigPath: resolve(import.meta.dirname, 'tsconfig.app.json'),
      entryRoot: resolve(import.meta.dirname, 'src'),
      pathsToAliases: false,
    }),
  ],
  build: {
    lib: {
      entry: {
        index: resolve(import.meta.dirname, 'src/index.ts'),
        internal: resolve(import.meta.dirname, 'src/internal.ts'),
        'engine-core': resolve(import.meta.dirname, 'src/engine-core.ts'),
        constants: resolve(import.meta.dirname, 'src/constants.ts'),
        extensions: resolve(import.meta.dirname, 'src/extensions/all.ts'),
        reactivity: resolve(import.meta.dirname, 'src/reactivity.ts'),
        'reactivity-ambient': resolve(import.meta.dirname, 'src/reactivity-ambient.ts'),
        'list-engine': resolve(import.meta.dirname, 'src/list-engine.ts'),
        list: resolve(import.meta.dirname, 'src/list.ts'),
      },
      name: 'VirtualScrollCore',
      formats: [ 'es', 'cjs' ],
      fileName: (format, entryName) => `${ entryName }.${ format === 'es'
        ? 'mjs'
        : 'cjs' }`,
    },
    sourcemap: true,
  },
});
