/**
 * Build-time flag replaced by the bundler.
 *
 * `true` while building the lean `./core` entry, `false` for the full entry. It
 * is undefined outside a build (dev server, tests), which the `typeof` guard
 * reads as `false`.
 */
/* v8 ignore next 2 -- the flag is undefined outside the two builds (vite.config.core.ts) */
export const IS_CORE_BUILD
  /* eslint-disable-next-line no-undef -- injected by the bundler (see globals.d.ts) */
  = typeof __VS_CORE_BUILD__ === 'boolean' && __VS_CORE_BUILD__;
