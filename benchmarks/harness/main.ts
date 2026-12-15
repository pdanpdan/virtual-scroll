import { createApp } from 'vue';

import './style.css';

async function boot() {
  const loaders = {
    ours: () => import('./harnesses/OursHarness.vue'),
    tanstack: () => import('./harnesses/TanstackHarness.vue'),
    virtua: () => import('./harnesses/VirtuaHarness.vue'),
  };

  const params = new URLSearchParams(window.location.search);
  const lib = params.get('lib') ?? 'ours';
  if (!(lib in loaders)) {
    throw new Error(`Unknown benchmark library: ${ lib }`);
  }

  const mod = await loaders[ lib as keyof typeof loaders ]();
  const start = performance.now();
  createApp(mod.default).mount('#app');

  const { promise, resolve } = Promise.withResolvers<void>();
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      resolve();
    });
  });
  await promise;

  if (window.__bench) {
    window.__bench.mountMs = performance.now() - start;
    window.__bench.ready = true;
  }
}

boot();
