# Reproducible Benchmarks

Measures 100,000 rows in Chromium against pinned baseline libraries, across three scenarios:
dynamic-height vertical, fixed-height vertical, and fixed-width horizontal rows.

## Captured results

The table below reflects one captured run against pinned baseline versions: `@pdanpdan/virtual-scroll-vue` 2.4.1, `@tanstack/vue-virtual` 3.13.50 and `virtua` 0.54.0. Environment from `results.json`:

- **CPU:** Intel(R) Core(TM) Ultra 7 255H, 16 cores
- **Platform:** linux 7.2.15-76070215-generic x64
- **Browser:** Chromium 160.0.8195.19 — headless for mount/FPS/jump, headed for native scrollbar drag
- **Date:** 2026-12-15
- **Versions:** `@pdanpdan/virtual-scroll-vue` 2.4.1, `@tanstack/vue-virtual` 3.13.50, `virtua` 0.54.0
- **Scenarios:** dynamic vertical (heights 40 / 72 / 104 px by `index % 3`, measured dynamically), fixed vertical (48 px), horizontal (80 px wide)
- **Runs:** median of 3 iterations per scenario/library
- **Viewport:** 1000x800

| Scenario | Library | Mount (ms) | Scroll FPS | Max frame (ms) | Jump (ms) | Smooth start (ms) | Drag (ms) |
|---|---|---:|---:|---:|---:|---:|---:|
| dynamic | `@pdanpdan/virtual-scroll-vue` | 30.8 | 60.5 | 16.8 | 14.6 | 44.7 | 193.4 |
| dynamic | `@tanstack/vue-virtual` | 26.1 | 60.4 | 16.8 | 16.2 | 42.5 | 204.5 |
| dynamic | `virtua` | 30.5 | 60.5 | 16.8 | 15.0 | 2598.5 | 181.2 |
| fixed | `@pdanpdan/virtual-scroll-vue` | 31.2 | 60.4 | 16.8 | 14.8 | 45.9 | 194.4 |
| fixed | `@tanstack/vue-virtual` | 25.0 | 60.5 | 16.8 | 15.3 | 46.1 | 179.3 |
| fixed | `virtua` | 23.3 | 60.6 | 16.8 | 15.1 | 2559.3 | 193.7 |
| horizontal | `@pdanpdan/virtual-scroll-vue` | 24.7 | 60.5 | 16.8 | 14.8 | 46.8 | 191.5 |
| horizontal | `@tanstack/vue-virtual` | 28.6 | 60.4 | 16.8 | 15.7 | 45.3 | 227.9 |
| horizontal | `virtua` | 24.3 | 60.6 | 16.8 | 15.5 | 2962.9 | 229.5 |

## Methodology

- **Mount:** `createApp(...).mount('#app')` to the second animation frame. Module import time is excluded.
- **Scroll FPS:** 3 seconds of continuous scrolling at 60 px per animation frame along the active axis; reports achieved frames per second and the slowest frame.
- **Jump:** time from an instant `scrollToIndex(80_000)` until a row with index 80,000 is present in the DOM. `@pdanpdan/virtual-scroll` defaults to `behavior: 'smooth'`, so its harness passes `behavior: 'auto'` to match TanStack/virtua's instant behavior.
- **Smooth start:** time from a smooth `scrollToIndex(80_000)` (ours `behavior: 'smooth'`, TanStack `behavior: 'smooth'`, virtua `smooth: true`) until the scroll offset moves and the rendered DOM window updates. This measures first-response latency; animation duration is browser-controlled and not a library metric.
- **Drag:** native scrollbar thumb drag (pointer down, then 60 px drag) until the rendered DOM window updates. Native scrollbars are not hit-testable in headless Chromium, so this metric runs in headed Chromium when a display is available (or with `BENCH_DRAG=1`); otherwise it is recorded as `n/a`.
- **Harness wiring:** each harness renders the same row content and scroll-container size using each library's documented Vue API. Our harness and virtua pass fixed sizes in the fixed and horizontal scenarios and leave `itemSize` unset in the dynamic scenario so rows are measured; TanStack uses `estimateSize` plus `measureElement` for dynamic rows and fixed estimates otherwise.

## Trend history

Each run appends a compact summary to `history.jsonl` (date, environment, pinned versions, medians) so results can be compared over time. Commit the updated `results.json`, `history.jsonl`, and README tables together when the harness or benchmarked versions change.

## Run locally

```bash
pnpm install
pnpm --filter @pdanpdan/virtual-scroll-vue build
pnpm --filter @pdanpdan/virtual-scroll-benchmarks exec playwright install chromium
pnpm --filter @pdanpdan/virtual-scroll-benchmarks bench
```

On Linux without a display, run under Xvfb to include the drag metric: `xvfb-run -a pnpm --filter @pdanpdan/virtual-scroll-benchmarks bench`. Run a subset with `BENCH_LIBS=ours,tanstack BENCH_SCENARIOS=fixed BENCH_ITERATIONS=1`.

Results are written to `benchmarks/results.json` and the summary table is printed to stdout.

## Files

- `harness/` - Vue harness app (one component per library; scenario selected by query string)
- `run.mjs` - builds the harness, serves it, drives Chromium, writes `results.json` and appends `history.jsonl`
- `results.json` - raw medians, individual samples, and environment details
- `history.jsonl` - one summary line per run
