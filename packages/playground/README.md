# Virtual Scroll Playground

Development and documentation site for the core engine and the Vue, React, Solid, Svelte and Angular adapters. The example pages use the Vue adapter; the configurator generates code for every adapter.

## Explore

- **Documentation and examples:** [pdanpdan.github.io/virtual-scroll](https://pdanpdan.github.io/virtual-scroll/)
- **Configurator:** [pdanpdan.github.io/virtual-scroll/configurator](https://pdanpdan.github.io/virtual-scroll/configurator/)
- **Comparison:** [pdanpdan.github.io/virtual-scroll/compare](https://pdanpdan.github.io/virtual-scroll/compare/)
- **LLM documentation:** [llms.txt](./public/llms.txt) ([web](https://pdanpdan.github.io/virtual-scroll/llms.txt))

## Getting started

1. Install dependencies from the repository root:

   ```bash
   pnpm install
   ```

2. Start the development server:

   ```bash
   pnpm dev
   ```

3. Open `http://localhost:3000/virtual-scroll`.

## Features

- **Live source:** changes under `packages/virtual-scroll-core/src` and `packages/virtual-scroll-vue/src` reload without a library rebuild.
- **SSG and hydration:** pages are prerendered and hydrated, so SSR behavior and hydration can be checked in place.
- **Configurator:** component and headless snippets for all five adapters, with table and masonry renderers.

## Tech stack

- [Vike](https://vike.dev/)
- [Vue 3](https://vuejs.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [daisyUI](https://daisyui.com/)
