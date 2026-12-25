# Changelog

## [3.1.1](https://github.com/pdanpdan/virtual-scroll/compare/v3.1.0...v3.1.1) (2026-12-25)

### Bug Fixes

* **vue:** restore sticky item positioning after CSS extraction ([9b4f5eb](https://github.com/pdanpdan/virtual-scroll/commit/9b4f5eb37dbcc30fbd3e72f95aa421e0e271694b))

## [3.1.0](https://github.com/pdanpdan/virtual-scroll/compare/v3.0.0...v3.1.0) (2026-12-25)

### Features

* **adapters:** native reactivity for Solid, Svelte and Angular ([3bbfa42](https://github.com/pdanpdan/virtual-scroll/commit/3bbfa42faa28aa6f94bbd03acd4133b49c845b5b))
* **list:** add minimal single-axis list engine and Vue ./list entry ([53d5d11](https://github.com/pdanpdan/virtual-scroll/commit/53d5d114f8643a17fad7e335b9d2068aa180e66d))

### Performance Improvements

* **core:** compact engine, logic, sizing and fenwick internals ([049cdac](https://github.com/pdanpdan/virtual-scroll/commit/049cdac7903f1fe7caf0373ff94b3c062c66201b))
* **core:** shrink keyboard and scrollbar controllers ([7be91e5](https://github.com/pdanpdan/virtual-scroll/commit/7be91e56c36812cda9b1b270129e820ee33ddef2))
* **vue:** shrink components, share CSS and ARIA, prune lean entry ([4162ac4](https://github.com/pdanpdan/virtual-scroll/commit/4162ac41a6879ae98ff0bda6ed274b949981459e))

All notable changes to the library packages are documented in this file.

## [3.0.0](https://github.com/pdanpdan/virtual-scroll/compare/v2.5.0...v3.0.0) (2026-12-24)

### ⚠ BREAKING CHANGES

* **svelte:** `@pdanpdan/virtual-scroll-svelte` now requires Svelte 5. Slots and `on:` events are replaced by snippets and callback props (`onScroll`, `onVisibleRangeChange`, `onLoad`, `onItemActivate`); the `header`/`footer` value props are renamed to `headerContent`/`footerContent`.

### Features

* **svelte:** migrate adapter to Svelte 5 runes and snippets ([42941ea](https://github.com/pdanpdan/virtual-scroll/commit/42941eac3dab0152cfa1dbca72274063f5a95633))

### Bug Fixes

* **angular:** wire bound extensions during init ([2045e9c](https://github.com/pdanpdan/virtual-scroll/commit/2045e9c4a8fc27bc31082cc9ea21aee9662da916))
* **svelte:** render flow table spacer heights ([313dfb1](https://github.com/pdanpdan/virtual-scroll/commit/313dfb1fad0e358d3aed53d3c649bc87053f9dc2))

## [2.5.0](https://github.com/pdanpdan/virtual-scroll/compare/v2.4.1...v2.5.0) (2026-12-15)

### Bug Fixes

* apply item positioning and base box styles inline in the React, Solid, Svelte and Angular adapters ([cd55a93](https://github.com/pdanpdan/virtual-scroll/commit/cd55a931c8db0728b5ff339c413ca8d5cbb90336))

## [2.4.1](https://github.com/pdanpdan/virtual-scroll/compare/v2.4.0...v2.4.1) (2026-12-02)

### Bug Fixes

* emit package specifiers instead of workspace source paths in published type declarations ([bf77671](https://github.com/pdanpdan/virtual-scroll/commit/bf776710ecd3bb859ec579771935c9e5d5460abb))

## [2.4.0](https://github.com/pdanpdan/virtual-scroll/compare/v2.3.0...v2.4.0) (2026-12-02)

### Bug Fixes

* drive every adapter list and table from the core scroll controller ([e70af01](https://github.com/pdanpdan/virtual-scroll/commit/e70af017047c7377b013b490792a94f9a66e975c))
* **sticky:** guard rendered-item hooks before initialization so grid setups do not crash when another extension triggers a render ([37193fc](https://github.com/pdanpdan/virtual-scroll/commit/37193fc671443d442fd67bb9ac3683212cca931b6))

### Features

* **adapters:** add React, Solid, Svelte and Angular support ([ca7683e](https://github.com/pdanpdan/virtual-scroll/commit/ca7683eb6f7ba803975fe441fd444f2d659f6565))

## [2.3.0](https://github.com/pdanpdan/virtual-scroll/compare/v2.2.0...v2.3.0) (2026-10-29)

### Bug Fixes

* keep focus and scroll position when the user takes over ([a84c7ad](https://github.com/pdanpdan/virtual-scroll/commit/a84c7ada495c9e55fd964cadeb6d08747aa4724c))
* keep sizes and scroll position across item changes ([faf0847](https://github.com/pdanpdan/virtual-scroll/commit/faf08470bd09b2a3c8b59352df24d79866a0c607))
* keep the aria active descendant valid ([3ab9476](https://github.com/pdanpdan/virtual-scroll/commit/3ab9476ba16ae1dc5d78d2c5a9fd828435bae218))

### Features

* add remeasureItem to the components ([f70a32b](https://github.com/pdanpdan/virtual-scroll/commit/f70a32ba62cfa57fc17317f91cfc2ef58b9f436d))
* render masonry on the server ([bdf78ab](https://github.com/pdanpdan/virtual-scroll/commit/bdf78ab60bd421e483942469fc75eac87d0ce5a4))

## [2.2.0](https://github.com/pdanpdan/virtual-scroll/compare/v2.1.1...v2.2.0) (2026-09-22)

### Performance Improvements

* **virtual-scroll:** cut the keyboard handler's size and per-key allocations ([138dfba](https://github.com/pdanpdan/virtual-scroll/commit/138dfba92fd20215f4763cb855f664ce307ff44b))
* **virtual-scroll:** keep the scrollbar overlay out of the table entries ([c12d0a7](https://github.com/pdanpdan/virtual-scroll/commit/c12d0a7a611af3e9506d9d05f63e006d32e66766))

## [2.1.1](https://github.com/pdanpdan/virtual-scroll/compare/v2.1.0...v2.1.1) (2026-09-22)

### Bug Fixes

* **virtual-scroll:** hide the masonry native scrollbar outright ([cf673c1](https://github.com/pdanpdan/virtual-scroll/commit/cf673c15ef409eeb297491c7022c8230a13eb7b0))
* **virtual-scroll:** repair the snapping axis, the container tag and the lean entry ([8c70380](https://github.com/pdanpdan/virtual-scroll/commit/8c703801f80c17b537863a5f20894f9e816e72a2))

## [2.1.0](https://github.com/pdanpdan/virtual-scroll/compare/v2.0.0...v2.1.0) (2026-09-20)

### Bug Fixes

* **virtual-scroll:** keep measurement corrections in the container's scroll space ([7de0dfc](https://github.com/pdanpdan/virtual-scroll/commit/7de0dfcbe319184bb3a41048663e057789f3322d))
* **virtual-scroll:** re-measure auto-sized flow columns once item rows render ([d30ac17](https://github.com/pdanpdan/virtual-scroll/commit/d30ac173ead5203337219f998840ceb12448abc4))

## [2.0.0](https://github.com/pdanpdan/virtual-scroll/compare/v1.0.0...v2.0.0) (2026-09-19)

* refactor(virtual-scroll)!: move sticky pinning into useStickyExtension ([b3b1217](https://github.com/pdanpdan/virtual-scroll/commit/b3b1217b71453a1d7ee4b0be0e4fb2084bcf2353))

### Bug Fixes

* **virtual-scroll:** create the live region outside the template ([d209307](https://github.com/pdanpdan/virtual-scroll/commit/d2093074ade8df8601902f438081b4b40c13a159))
* **virtual-scroll:** keep measured content under the pointer during a drag ([3856039](https://github.com/pdanpdan/virtual-scroll/commit/3856039df399a2f6d9030c6a100dcbe96db7bd07))
* **virtual-scroll:** type the exposed active-item members on the instance ([07f6aa6](https://github.com/pdanpdan/virtual-scroll/commit/07f6aa67c8a7afe6b4f4da127753defda3faaf12))

### Features

* **virtual-scroll:** accept reactive props in the keyboard composable ([42198c3](https://github.com/pdanpdan/virtual-scroll/commit/42198c32c98b4066c629961c14fbf55c0b556fa1))
* **virtual-scroll:** add the lean ./core entry ([a2036e2](https://github.com/pdanpdan/virtual-scroll/commit/a2036e285a7a70e8cfd954719b722cb5efa966b2))
* **virtual-scroll:** load in the scroll direction and add scroll snapshots ([57b53b3](https://github.com/pdanpdan/virtual-scroll/commit/57b53b3b2c2c2fcf0e7f16419ecf556750a5f38e))
* **virtual-scroll:** track an active item for keyboard navigation ([9a08d0a](https://github.com/pdanpdan/virtual-scroll/commit/9a08d0a0d00b503bf8c44e6e2b0fe9c8a499ec3d))

### BREAKING CHANGES

* sticky pinning now requires `useStickyExtension()`. A
  `useVirtualScroll` consumer that sets `stickyIndices` without the extension keeps
  the layout offsets but no longer keeps the previous sticky item rendered or marks
  items active. `VirtualScroll`, `VirtualScrollTable` and the masonry component
  already wire the extension, so their behaviour is unchanged.

## [1.0.0](https://github.com/pdanpdan/virtual-scroll/compare/v0.13.2...v1.0.0) (2026-09-12)

* refactor(virtual-scroll)!: rename getColIndexAt to getColumnIndexAt ([f16ec72](https://github.com/pdanpdan/virtual-scroll/commit/f16ec72bf0a72a405eac5204f3a85d4ab2af05ab))
* build(virtual-scroll)!: publish the internal entry and the 1.0 metadata ([d91add3](https://github.com/pdanpdan/virtual-scroll/commit/d91add38151bbebc3eedc2ae6ce322dc934e9dc7))
* refactor(virtual-scroll)!: curate the package entry and add the ./internal subpath ([a39fe3a](https://github.com/pdanpdan/virtual-scroll/commit/a39fe3a7708fddcbfa0b4ec82562218f61cc9c33))
* feat(virtual-scroll)!: declare the engine return type and accept reactive props ([cda484f](https://github.com/pdanpdan/virtual-scroll/commit/cda484fa00a901b8b7b72fb43b50e77b6eab0520))
* fix(virtual-scroll)!: align the table's public types with its runtime API ([284c52b](https://github.com/pdanpdan/virtual-scroll/commit/284c52bcd0588427957df7f3bf3276450ec9e66a))

### Bug Fixes

* **virtual-scroll:** render valid ARIA roles and scrollbar labels ([0ed0321](https://github.com/pdanpdan/virtual-scroll/commit/0ed0321a6311b4f688613185b8277e7b6c20bade))
* **VirtualScrollMasonry:** resolve the instance id during setup ([b4a70d5](https://github.com/pdanpdan/virtual-scroll/commit/b4a70d50a09fe6a0cacb9bd66697644dfdf9192d))

### Features

* **virtual-scroll:** add ScrollToOffsetOptions for programmatic scrolls ([3504b39](https://github.com/pdanpdan/virtual-scroll/commit/3504b39de676fe149d7d2d273f93b593ef355081))
* **virtual-scroll:** describe the full exposed instance in VirtualScrollInstance ([1287ece](https://github.com/pdanpdan/virtual-scroll/commit/1287ece64aa0543032b51b5b3bfa8c7c4c132dd2))

### BREAKING CHANGES

* `getColIndexAt` is renamed to `getColumnIndexAt` on the engine return,
  `VirtualScrollInstance`, `ExtensionContext.methods` and the keyboard composable
  options.
* `useVirtualScroll` no longer returns `__internalState`. Read the engine refs from
  `ExtensionContext.internalState` in an extension, or type the result as
  `UseVirtualScrollReturn<T>` and use the documented members.
* `VirtualScrollTableComponentProps` no longer declares `containerTag`, `wrapperTag`,
  `itemTag`, `headerTag` or `footerTag` (they never had an effect on the table - use
  `VirtualScroll` when you need custom tags), and `VirtualScrollTableInstance` no
  longer declares `headerTag`/`footerTag`.
* the root entry no longer re-exports the engine internals:

  - the `calculate*` layer (`calculateRange`, `calculateTotalSize`, ...) plus
    `SnapResult`, `displayToVirtual`, `virtualToDisplay`, `isItemVisible`,
    `findPrevStickyIndex` and `resolveSnap`;
  - the DOM scroll helpers (`isWindow`, `isBody`, `isWindowLike`, `isElement`,
    `isScrollableElement`, `scrollTo`, `isScrollToIndexOptions`, `getPaddingX`,
    `getPaddingY`);
  - the sizing layer (`useVirtualScrollSizes`, `UseVirtualScrollSizesProps`);
  - the parameter bags (`RangeParams`, `ColumnRangeParams`, `StickyParams`,
    `ItemPositionParams`, `ItemStyleParams`, `ScrollTargetParams`, `ScrollTargetResult`,
    `TotalSizeParams`).

  Import them from `@pdanpdan/virtual-scroll/internal`, which carries no compatibility
  guarantee. `FenwickTree`, `BROWSER_MAX_SIZE`, the components, the composables, the
  extension contract and the types stay on the root entry.
* Vue `^3.5.0` is now required (`useId` provides the generated container ids);
  installing with 3.0-3.4 fails the peer check.

## [0.13.2](https://github.com/pdanpdan/virtual-scroll/compare/v0.13.1...v0.13.2) (2026-09-10)

### Bug Fixes

* **VirtualScrollMasonry:** re-apply re-layout scroll writes the browser clamps ([53fe5ad](https://github.com/pdanpdan/virtual-scroll/commit/53fe5ad907a99c86c010f9f4c8358d81fe17a44b))

## [0.13.1](https://github.com/pdanpdan/virtual-scroll/compare/v0.13.0...v0.13.1) (2026-09-04)

### Bug Fixes

* **VirtualScroll:** autodetect changes in starting scroll position of first item in the list ([e14dd4c](https://github.com/pdanpdan/virtual-scroll/commit/e14dd4c52e86a4385d9ce3e1ae3957c3e0bbb286))

## [0.13.0](https://github.com/pdanpdan/virtual-scroll/compare/v0.12.0...v0.13.0) (2026-09-03)

### Bug Fixes

* **virtual-scroll:** anchor scroll targets at the container padding box ([03945c6](https://github.com/pdanpdan/virtual-scroll/commit/03945c6cccd840ef6b059b579697a5806b600e96))
* **virtual-scroll:** opt out of browser scroll anchoring ([7168285](https://github.com/pdanpdan/virtual-scroll/commit/71682859e72363c688a8dca2aecb8c79cd205926))

### Features

* **virtual-scroll:** dedicated VirtualScrollTable and semantic tag props ([ea5b4a2](https://github.com/pdanpdan/virtual-scroll/commit/ea5b4a2f9c3ed34752433d76eee0f77ab14c7d05))
* **virtual-scroll:** masonry column layout module ([66d61ff](https://github.com/pdanpdan/virtual-scroll/commit/66d61ff3fe59147bcd52e2ddc632398d0bd1e743))
* **virtual-scroll:** masonry virtualization in one scroll container ([c8eedf7](https://github.com/pdanpdan/virtual-scroll/commit/c8eedf7e63fd5786e3dae806dfb3089adac2e80f))
* **virtual-scroll:** re-clamp end-anchored scrolls as measurements settle ([a60d79c](https://github.com/pdanpdan/virtual-scroll/commit/a60d79c843042f441c4eaf7c5e470e08153146ed))
* **virtual-scroll:** support sparse index-only items arrays ([a323cbe](https://github.com/pdanpdan/virtual-scroll/commit/a323cbed1d42759a9bc3f2218198ba510c1893e7))

### Performance Improvements

* **virtual-scroll:** drop per-row storage and re-walks for uniform axes ([fdcdb0f](https://github.com/pdanpdan/virtual-scroll/commit/fdcdb0feb225c41e83743148116320a555f4a394))
* **virtual-scroll:** grow Fenwick tree incrementally on resize ([039fa01](https://github.com/pdanpdan/virtual-scroll/commit/039fa01048fa921335198897b03351f071836d7a))

## [0.11.6](https://github.com/pdanpdan/virtual-scroll/compare/v0.11.5...v0.11.6) (2026-09-01)

### Bug Fixes

* guard against reading window on SSR ([c82c762](https://github.com/pdanpdan/virtual-scroll/commit/c82c7629c0f672f5db5a69589b7fe882de75d637))

## [0.11.5](https://github.com/pdanpdan/virtual-scroll/compare/v0.11.4...v0.11.5) (2026-09-01)

### Bug Fixes

* jump to header with sticky headers ([c65ad15](https://github.com/pdanpdan/virtual-scroll/commit/c65ad15c57efe05a78fdbe3ac5b37ef62b53a86b))
* re-sync internal scroll when size changes without scroll event ([f074f5b](https://github.com/pdanpdan/virtual-scroll/commit/f074f5be97bda696060e6fa009039d8791e6e923))
* recalculate item sizes when gap changes in dynamic mode ([0e185d3](https://github.com/pdanpdan/virtual-scroll/commit/0e185d31e5d7db3ac22b75118d81e07e5bc32ccd))

## [0.11.4](https://github.com/pdanpdan/virtual-scroll/compare/v0.11.3...v0.11.4) (2026-08-31)

### Bug Fixes

* account for container padding when positioning virtual scrollbars ([88201e1](https://github.com/pdanpdan/virtual-scroll/commit/88201e18431bc3053cd929893d8d521a569e71f0))
* scroll positioning to bottom while content is still showing ([900797f](https://github.com/pdanpdan/virtual-scroll/commit/900797f9fe10fbbac7e9c5475793c6b3ea1a6da4))
* show the loading slot as soon as loading is triggered in infinite scroll ([a932f01](https://github.com/pdanpdan/virtual-scroll/commit/a932f01c06c8f6c430a987d0bd5871e32b46d701))

## [0.11.3](https://github.com/pdanpdan/virtual-scroll/compare/v0.11.2...v0.11.3) (2026-08-30)

### Bug Fixes

* do not clamp scroll before the loading slot when scrolling to end ([ceabc86](https://github.com/pdanpdan/virtual-scroll/commit/ceabc86b5f9ee3526896e78356acb8fd47b6ef71))
* keep sticky section headers below the sticky header if it exists ([d5da8bb](https://github.com/pdanpdan/virtual-scroll/commit/d5da8bb4a0ca67170b09df81ef3b47caea4d4f9c))
* scroll while loading new content and pg_up/down scroll for large items ([04f20e2](https://github.com/pdanpdan/virtual-scroll/commit/04f20e2338b22b89ecef61f4a145db4f025b1041))

## [0.11.2](https://github.com/pdanpdan/virtual-scroll/compare/v0.11.1...v0.11.2) (2026-08-30)

### Bug Fixes

* **build:** adapt to changes in vite config to fix location of generated d.ts file ([6a7a85b](https://github.com/pdanpdan/virtual-scroll/commit/6a7a85b1bc7f3fb44fbaa2044aed7fa25effa9ea)), closes [#2](https://github.com/pdanpdan/virtual-scroll/issues/2)

## [0.11.1](https://github.com/pdanpdan/virtual-scroll/compare/v0.11.0...v0.11.1) (2026-07-20)

### Bug Fixes

* dead CSS, doc corrections, expose missing methods ([c921ce8](https://github.com/pdanpdan/virtual-scroll/commit/c921ce83a67aeb27452c77e12db4aad73e302768))

## [0.11.0](https://github.com/pdanpdan/virtual-scroll/compare/v0.10.3...v0.11.0) (2026-05-22)

### Features

* extract scroll inertia, kbd interactions, and observers in composables ([6b68f89](https://github.com/pdanpdan/virtual-scroll/commit/6b68f8923ea4d1bdffc065eecf1b37347f967649))

## [0.10.3](https://github.com/pdanpdan/virtual-scroll/compare/v0.10.2...v0.10.3) (2026-03-14)

### Bug Fixes

* initial scroll to bottom ([6f0106f](https://github.com/pdanpdan/virtual-scroll/commit/6f0106f39b00930d0c072ed96f2406ada797bfbf))

## [0.10.2](https://github.com/pdanpdan/virtual-scroll/compare/v0.10.1...v0.10.2) (2026-03-14)

### Bug Fixes

* corner case where initial content was not initially rendered if screen was resized ([0364b2c](https://github.com/pdanpdan/virtual-scroll/commit/0364b2c712d0a3ccc9367ee80401140f74e895cb))

## [0.10.1](https://github.com/pdanpdan/virtual-scroll/compare/v0.10.0...v0.10.1) (2026-03-02)

### Bug Fixes

* prevent auto scroll on android when snap is enabled ([63b3b2d](https://github.com/pdanpdan/virtual-scroll/commit/63b3b2d123a740fa4659749247821cf56f33dc8a))

## [0.10.0](https://github.com/pdanpdan/virtual-scroll/compare/v0.9.1...v0.10.0) (2026-03-02)

### Features

* add a new scroll snap mode 'next' ([aff1b4b](https://github.com/pdanpdan/virtual-scroll/commit/aff1b4bc7bd3cc49918a4789be70ad10b8972d73))
* expose handleScrollCorrection and component properties ([47b2b32](https://github.com/pdanpdan/virtual-scroll/commit/47b2b32c2a08e37d5a547a42c3b7ab6ff56fac5a))
* implement modular extension system ([9f48baa](https://github.com/pdanpdan/virtual-scroll/commit/9f48baa7bb374a18d15f488b6ba20b406cb16a83))
* support array-based circular sizing patterns ([57be4e6](https://github.com/pdanpdan/virtual-scroll/commit/57be4e676666dd06e63e71ee6d5ed9c0da9e6b0f))
* use smooth scrolling for final snap scroll ([f54eb57](https://github.com/pdanpdan/virtual-scroll/commit/f54eb57fd106aac365059fbcca8c101d672d7557))

## [0.9.1](https://github.com/pdanpdan/virtual-scroll/compare/v0.9.0...v0.9.1) (2026-03-01)

### Performance Improvements

* internal optimization for sticky items ([b90b40b](https://github.com/pdanpdan/virtual-scroll/commit/b90b40bbf87e429c4b7f7794aa68e15d403b9da0))

## [0.9.0](https://github.com/pdanpdan/virtual-scroll/compare/v0.8.0...v0.9.0) (2026-02-18)

### Features

* **core:** allow optional indices in scrollToIndex and simplify scroll utilities ([08a5ec5](https://github.com/pdanpdan/virtual-scroll/commit/08a5ec5ed101d13d486867849dd5d6ad3ded65ae))
* **navigation:** ensure PageUp/PageDown respect snap mode ([ee5b7fb](https://github.com/pdanpdan/virtual-scroll/commit/ee5b7fb8e2103c470f1497a54e31b66f35103d4d))
* **navigation:** improve PageUp/PageDown behavior by using scrollToIndex with snapping ([34ce83f](https://github.com/pdanpdan/virtual-scroll/commit/34ce83fa3e14cb68eec14c4d8463b01c0a1262b6))

## [0.8.0](https://github.com/pdanpdan/virtual-scroll/compare/v0.7.0...v0.8.0) (2026-02-07)

### Features

* use lightningcss with profile widely-available to compile css ([ed05e47](https://github.com/pdanpdan/virtual-scroll/commit/ed05e4777af04ecb6b98ffdd31c681a1a2b16a86))

## [0.7.0](https://github.com/pdanpdan/virtual-scroll/compare/v0.6.1...v0.7.0) (2026-02-03)

### Features

* **virtual-scroll:** implement comprehensive ARIA support ([fb8d464](https://github.com/pdanpdan/virtual-scroll/commit/fb8d464ed2871dd59fa4b920ee91bfa92d5632bd))

## [0.6.0](https://github.com/pdanpdan/virtual-scroll/compare/v0.5.0...v0.6.0) (2026-02-02)

### Bug Fixes

* **virtual-scroll:** improve sticky logic and axis-specific active states ([ec4cbfd](https://github.com/pdanpdan/virtual-scroll/commit/ec4cbfdf625ddb16e21463d6ba2da400eb9b5c5f))

### Features

* **virtual-scroll:** add universal scrollTo utility and improve element detection ([89c5124](https://github.com/pdanpdan/virtual-scroll/commit/89c51244fecedf81c5e7de332513c0a8c2ee7888))

## [0.5.0](https://github.com/pdanpdan/virtual-scroll/compare/v0.4.0...v0.5.0) (2026-02-01)

### Bug Fixes

* add defensive guards to watchers and safety checks for calculations ([f5da01f](https://github.com/pdanpdan/virtual-scroll/commit/f5da01f17ba51ad7f9b84c3b6fc7c07f10377638))

### Features

* add VirtualScrollbar component and useVirtualScrollbar composable ([ef3c183](https://github.com/pdanpdan/virtual-scroll/commit/ef3c1838b7564bfe2d1d747191ff8e17debed6bb))
* enhance VirtualScroll component with scrollbars and emulated touch ([0937c06](https://github.com/pdanpdan/virtual-scroll/commit/0937c06150366ce7c10308d6a0b0b66743a055a7))
* implement coordinate scaling and RTL support for massive lists ([12799ab](https://github.com/pdanpdan/virtual-scroll/commit/12799aba4d81563b983f28c4af107e1651db3d80))
* **virtual-scrollbar:** reorganize props exported by useVirtualScrollbar composable ([2115f3c](https://github.com/pdanpdan/virtual-scroll/commit/2115f3c65eaf96a7cd77ce0c05c7e1c09cb83454))
* **virtual-scroll:** improve SSR visual accuracy and scaling synchronization ([54117ea](https://github.com/pdanpdan/virtual-scroll/commit/54117eaa41627e41f4901554cbf40f1fa7d69fa8))
* **virtual-scroll:** move styles in components layer ([bd153fd](https://github.com/pdanpdan/virtual-scroll/commit/bd153fd90104d8902c30121b8e524e452ba0aea5))

## [0.4.0](https://github.com/pdanpdan/virtual-scroll/compare/v0.3.0...v0.4.0) (2026-01-23)

### Features

* improve scroll logic and add tests ([a66862f](https://github.com/pdanpdan/virtual-scroll/commit/a66862fcb56ef28b87224d91025adaae20e52025))
* refactor virtual scroll logic and enhance DX ([f6ca3f0](https://github.com/pdanpdan/virtual-scroll/commit/f6ca3f091fbaa654a0db78945d61d3ada97f2b29))

## [0.3.0](https://github.com/pdanpdan/virtual-scroll/compare/v0.2.1...v0.3.0) (2026-01-20)

### Features

* add cjs and umd build artifacts ([fa5c046](https://github.com/pdanpdan/virtual-scroll/commit/fa5c046188dbb1dd8596c4b2c98657c74be5dc34))
* enhances dynamic sizing and refresh logic ([a113c83](https://github.com/pdanpdan/virtual-scroll/commit/a113c833ad4f091e8147df231aa00be580641a8b))
* refactors slot handling using `defineSlots` ([fd47f28](https://github.com/pdanpdan/virtual-scroll/commit/fd47f28b74a9f3d8fc152e078e44f88310ead9f8))

## [0.2.1](https://github.com/pdanpdan/virtual-scroll/compare/v0.2.0...v0.2.1) (2026-01-18)

### Bug Fixes

* keyboard scroll clamping should only apply to virtualized direction ([cb3b1b1](https://github.com/pdanpdan/virtual-scroll/commit/cb3b1b1530bb40424ac36ce154a1913f94ce2a51))
* keyboard scroll wrong calculations ([2137c20](https://github.com/pdanpdan/virtual-scroll/commit/2137c2003857f3c95cfcc55129c6f8114aaef3b3))
* prevent keyboard scroll after end of list ([b97dc10](https://github.com/pdanpdan/virtual-scroll/commit/b97dc100194fbf12d2503bb14d8c5f98eb80273a))

## [0.2.0](https://github.com/pdanpdan/virtual-scroll/compare/v0.1.0...v0.2.0) (2026-01-17)

### Features

* create d.ts files for published package ([f5df730](https://github.com/pdanpdan/virtual-scroll/commit/f5df73005206be2a51d84964e40eb8008db91368))

## 0.1.0 (2026-01-17)

### Features

* complete implementation of the virtual scroll component, composable and calculation layer ([57d1415](https://github.com/pdanpdan/virtual-scroll/commit/57d14153466d1f58b7f5918de42ddb5c25a7e1ba))
