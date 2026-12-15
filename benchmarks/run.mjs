/**
 * Reproducible browser benchmark for 100,000 rows.
 *
 * Builds the harness against the workspace packages listed in package.json,
 * serves the production bundle, and measures with headless Chromium.
 *
 * Scenarios:
 *   - dynamic: vertical rows with measured heights cycling 40 / 72 / 104 px
 *   - fixed: vertical rows with fixed 48 px heights
 *   - horizontal: horizontal rows with fixed 80 px widths
 *
 * Metrics:
 *   - mount: createApp + mount to the second animation frame
 *   - scroll FPS: 3s of continuous 60px/frame scrolling
 *   - jump latency: instant scrollToIndex(80_000) until the target row is in the DOM
 *   - smooth jump latency: the same jump using each library's smooth scroll
 *
 * Usage: pnpm --filter @pdanpdan/virtual-scroll-benchmarks bench
 * Requires the virtual-scroll-vue dist build (`pnpm --filter @pdanpdan/virtual-scroll-vue build`).
 */
import { existsSync, readFileSync } from 'node:fs';
import { appendFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { arch, cpus, platform, release } from 'node:os';
import { extname, resolve } from 'node:path';
import process from 'node:process';

import { chromium } from '@playwright/test';
import vue from '@vitejs/plugin-vue';
import { build } from 'vite';

const ROOT = import.meta.dirname;
const HARNESS_DIR = resolve(ROOT, 'harness');
const DIST_DIR = resolve(ROOT, '.cache/dist');
const RESULTS_FILE = resolve(ROOT, 'results.json');
const ITERATIONS = Number(process.env.BENCH_ITERATIONS ?? 3);
const LIBS = (process.env.BENCH_LIBS ?? 'ours,tanstack,virtua').split(',');
const SCENARIOS = (process.env.BENCH_SCENARIOS ?? 'dynamic,fixed,horizontal').split(',');
const TARGET_INDEX = 80_000;
const SCROLL_DURATION_MS = 3000;
const SCROLL_STEP_PX = 60;
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
};

function median(values) {
  const sorted = [ ...values ].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[ middle - 1 ] + sorted[ middle ]) / 2
    : sorted[ middle ];
}

function round(value, digits = 2) {
  return Number(value.toFixed(digits));
}

function packageVersion(file) {
  try {
    return JSON.parse(readFileSync(file, 'utf8')).version;
  } catch {
    return 'unknown';
  }
}

/**
 * Measures native scrollbar drag response in a headed browser.
 * Native scrollbars are not hit-testable in headless Chromium, so this runs
 * only when a display is available (or BENCH_DRAG=1).
 */
async function measureDragLatency(browser, baseUrl, lib, scenario) {
  const context = await browser.newContext({
    viewport: { width: 1000, height: 800 },
  });
  const page = await context.newPage();
  try {
    await page.goto(`${ baseUrl }/?lib=${ lib }&scenario=${ scenario }`, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__bench?.ready === true, null, { timeout: 8000 });
    await page.waitForTimeout(150);
    const geometry = await page.evaluate(() => {
      const scroller = document.querySelector('.bench-scroller');
      if (!(scroller instanceof HTMLElement)) {
        throw new TypeError('Scroll container not found');
      }
      const rect = scroller.getBoundingClientRect();
      return {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
        scrollbarWidth: scroller.offsetWidth - scroller.clientWidth,
        scrollbarHeight: scroller.offsetHeight - scroller.clientHeight,
        horizontal: scroller.scrollWidth > scroller.clientWidth,
      };
    });
    if (geometry.horizontal
      ? geometry.scrollbarHeight <= 0
      : geometry.scrollbarWidth <= 0) {
      return null;
    }

    if (geometry.horizontal) {
      const y = geometry.top + geometry.height - geometry.scrollbarHeight / 2;
      // Skip the leading scrollbar arrow button; hit the thumb near the start.
      const x = geometry.left + geometry.scrollbarHeight * 1.6;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.evaluate(() => {
        const target = window;
        target.__dragInitialText = document.body.textContent ?? '';
        target.__dragStart = performance.now();
      });
      await page.mouse.move(x + 60, y, { steps: 4 });
    } else {
      const x = geometry.left + geometry.width - geometry.scrollbarWidth / 2;
      const y = geometry.top + geometry.scrollbarWidth * 1.6;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.evaluate(() => {
        const target = window;
        target.__dragInitialText = document.body.textContent ?? '';
        target.__dragStart = performance.now();
      });
      await page.mouse.move(x, y + 60, { steps: 4 });
    }
    const latency = await page.evaluate(async () => {
      const target = window;
      const deadline = performance.now() + 2000;
      const { promise, resolve } = Promise.withResolvers();
      const check = () => {
        if ((document.body.textContent ?? '') !== target.__dragInitialText) {
          resolve(performance.now() - target.__dragStart);
          return;
        }
        if (performance.now() > deadline) {
          resolve(null);
          return;
        }
        requestAnimationFrame(check);
      };
      requestAnimationFrame(check);
      return promise;
    });
    await page.mouse.up();
    return latency;
  } finally {
    await context.close();
  }
}

async function main() {
  if (!existsSync(resolve(ROOT, '../packages/virtual-scroll-vue/dist/index.mjs'))) {
    throw new Error('Build the library first: pnpm --filter @pdanpdan/virtual-scroll-vue build');
  }

  await build({
    root: HARNESS_DIR,
    configFile: false,
    logLevel: 'warn',
    plugins: [
      vue(),
    ],
    build: {
      outDir: DIST_DIR,
      emptyOutDir: true,
    },
  });

  const server = createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    const pathname = url.pathname === '/'
      ? '/index.html'
      : url.pathname;
    const file = resolve(DIST_DIR, `.${ pathname }`);
    try {
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': MIME[ extname(file) ] ?? 'application/octet-stream' });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end('not found');
    }
  });

  const { promise: listening, resolve: onListening } = Promise.withResolvers();
  server.listen(0, '127.0.0.1', onListening);
  await listening;
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${ port }`;

  const browser = await chromium.launch({ headless: true });
  const browserVersion = browser.version();
  let dragBrowser;
  if (process.env.DISPLAY || process.env.BENCH_DRAG === '1') {
    try {
      dragBrowser = await chromium.launch({ headless: false });
    } catch (error) {
      console.error('[bench] headed browser unavailable, skipping drag metric:', error.message);
    }
  }
  const dragBrowserVersion = dragBrowser?.version() ?? null;
  const results = {};

  try {
    for (const scenario of SCENARIOS) {
      results[ scenario ] = {};
      for (const lib of LIBS) {
        const samples = [];
        for (let iteration = 0; iteration < ITERATIONS; iteration++) {
          console.error(`[bench] ${ scenario }/${ lib } #${ iteration + 1 }`);
          const context = await browser.newContext({
            viewport: { width: 1000, height: 800 },
          });
          const page = await context.newPage();
          const pageErrors = [];
          page.on('pageerror', (error) => pageErrors.push(error.message));
          page.on('console', (message) => {
            if (message.type() === 'error') {
              console.error(`[${ scenario }/${ lib } console]`, message.text());
            }
          });

          await page.goto(`${ baseUrl }/?lib=${ lib }&scenario=${ scenario }`, { waitUntil: 'load' });
          try {
            await page.waitForFunction(() => window.__bench?.ready === true, null, { timeout: 8000 });
          } catch (error) {
            console.error(`[${ scenario }/${ lib }] page errors:`, pageErrors, await page.evaluate(() => ({
              html: document.body.innerHTML.slice(0, 300),
              bench: window.__bench,
            })));
            throw error;
          }
          await page.waitForTimeout(100);

          const mountMs = await page.evaluate(() => window.__bench.mountMs);

          const scroll = await page.evaluate(async ({ durationMs, step }) => {
            const scroller = document.querySelector('.bench-scroller');
            if (!(scroller instanceof HTMLElement)) {
              throw new TypeError('Scroll container not found');
            }
            scroller.scrollTop = 0;
            scroller.scrollLeft = 0;
            const { promise, resolve } = Promise.withResolvers();
            const start = performance.now();
            let last = start;
            let frames = 0;
            let maxFrameMs = 0;
            let slowFrames = 0;
            const vertical = scroller.scrollHeight > scroller.clientHeight;
            const tick = (now) => {
              const delta = now - last;
              last = now;
              frames++;
              if (delta > maxFrameMs) {
                maxFrameMs = delta;
              }
              if (delta > 34) {
                slowFrames++;
              }
              if (vertical) {
                scroller.scrollTop += step;
              } else {
                scroller.scrollLeft += step;
              }
              if (now - start < durationMs) {
                requestAnimationFrame(tick);
              } else {
                const elapsed = now - start;
                resolve({
                  fps: frames / (elapsed / 1000),
                  frames,
                  elapsedMs: elapsed,
                  maxFrameMs,
                  slowFrames,
                });
              }
            };
            requestAnimationFrame(tick);
            return promise;
          }, { durationMs: SCROLL_DURATION_MS, step: SCROLL_STEP_PX });

          const waitForTarget = (targetIndex) => {
            const label = `Row #${ targetIndex }`;
            const { promise, resolve, reject } = Promise.withResolvers();
            const start = performance.now();
            window.__bench.jump(targetIndex);
            const deadline = start + 5000;
            let frames = 0;
            const check = () => {
              frames++;
              if (document.body.textContent?.includes(label)) {
                resolve({ latencyMs: performance.now() - start, frames });
                return;
              }
              if (performance.now() > deadline) {
                reject(new Error(`Timed out waiting for ${ label }`));
                return;
              }
              requestAnimationFrame(check);
            };
            requestAnimationFrame(check);
            return promise;
          };

          const jump = await page.evaluate(`(${ waitForTarget })(${ TARGET_INDEX })`).catch(async (error) => {
            const debug = await page.evaluate(() => ({
              text: document.body.textContent?.slice(0, 200),
              html: document.body.innerHTML.slice(0, 600),
              scrollTop: document.querySelector('.bench-scroller')?.scrollTop,
            }));
            throw new Error(`${ scenario }/${ lib }: ${ error.message } (${ JSON.stringify(debug) })`);
          });

          // Reset to the start and measure the smooth variant of the same jump.
          await page.evaluate(() => {
            const scroller = document.querySelector('.bench-scroller');
            if (scroller instanceof HTMLElement) {
              scroller.scrollTop = 0;
              scroller.scrollLeft = 0;
            }
          });
          await page.waitForTimeout(300);
          const smoothJump = await page.evaluate(`(async (targetIndex) => {
            const scroller = document.querySelector('.bench-scroller');
            if (!(scroller instanceof HTMLElement)) {
              throw new TypeError('Scroll container not found');
            }
            const initialText = document.body.textContent ?? '';
            const { promise, resolve, reject } = Promise.withResolvers();
            const start = performance.now();
            window.__bench.jumpSmooth(targetIndex);
            const deadline = start + 5000;
            const check = () => {
              const moved = scroller.scrollTop > 0 || scroller.scrollLeft > 0;
              if (moved && (document.body.textContent ?? '') !== initialText) {
                resolve({ latencyMs: performance.now() - start });
                return;
              }
              if (performance.now() > deadline) {
                reject(new Error('Timed out waiting for smooth scroll to render'));
                return;
              }
              requestAnimationFrame(check);
            };
            requestAnimationFrame(check);
            return promise;
          })(${ TARGET_INDEX })`).catch(async (error) => {
            const debug = await page.evaluate(() => ({
              scrollTop: document.querySelector('.bench-scroller')?.scrollTop,
              scrollLeft: document.querySelector('.bench-scroller')?.scrollLeft,
            }));
            throw new Error(`${ scenario }/${ lib } smooth: ${ error.message } (${ JSON.stringify(debug) })`);
          });

          const dragLatencyMs = dragBrowser
            ? await measureDragLatency(dragBrowser, baseUrl, lib, scenario)
            : null;

          if (pageErrors.length > 0) {
            throw new Error(`${ scenario }/${ lib } page errors: ${ pageErrors.join('; ') }`);
          }
          samples.push({
            mountMs,
            fps: scroll.fps,
            maxFrameMs: scroll.maxFrameMs,
            slowFrames: scroll.slowFrames,
            jumpLatencyMs: jump.latencyMs,
            smoothJumpLatencyMs: smoothJump.latencyMs,
            dragLatencyMs,
          });
          await context.close();
        }

        const dragValues = samples
          .map((s) => s.dragLatencyMs)
          .filter((value) => value !== null);
        results[ scenario ][ lib ] = {
          mountMs: round(median(samples.map((s) => s.mountMs))),
          scrollFps: round(median(samples.map((s) => s.fps)), 1),
          maxFrameMs: round(median(samples.map((s) => s.maxFrameMs)), 1),
          slowFrames: round(median(samples.map((s) => s.slowFrames)), 1),
          jumpLatencyMs: round(median(samples.map((s) => s.jumpLatencyMs))),
          smoothJumpLatencyMs: round(median(samples.map((s) => s.smoothJumpLatencyMs))),
          dragLatencyMs: dragValues.length > 0
            ? round(median(dragValues))
            : null,
          samples,
        };
      }
    }
  } finally {
    await browser.close();
    await dragBrowser?.close();
    server.close();
  }

  const output = {
    environment: {
      date: new Date().toISOString().slice(0, 10),
      cpu: cpus()[ 0 ]?.model ?? 'unknown',
      cores: cpus().length,
      platform: `${ platform() } ${ release() } ${ arch() }`,
      browser: dragBrowserVersion
        ? `Chromium ${ browserVersion } (headless metrics) + Chromium ${ dragBrowserVersion } (headed drag)`
        : `Chromium ${ browserVersion } (headless; drag metric skipped - no display)`,
      versions: {
        '@pdanpdan/virtual-scroll-vue': packageVersion(resolve(ROOT, '../packages/virtual-scroll-vue/package.json')),
        '@tanstack/vue-virtual': packageVersion(resolve(ROOT, 'node_modules/@tanstack/vue-virtual/package.json')),
        virtua: packageVersion(resolve(ROOT, 'node_modules/virtua/package.json')),
      },
      viewport: '1000x800',
      rows: 100_000,
      scenarios: {
        dynamic: 'vertical rows, heights 40 / 72 / 104 px by index % 3 (measured dynamically)',
        fixed: 'vertical rows, fixed 48 px height',
        horizontal: 'horizontal rows, fixed 80 px width',
      },
      iterations: ITERATIONS,
      scroll: `${ SCROLL_DURATION_MS } ms at ${ SCROLL_STEP_PX } px/frame`,
      jump: `instant scrollToIndex(${ TARGET_INDEX }) until target row is in the DOM`,
      smoothJump: `smooth scrollToIndex(${ TARGET_INDEX }) from index 0 until the first rendered window update`,
      drag: 'native scrollbar thumb drag (pointer down + 60px drag) until the first rendered window update; headed Chromium only',
    },
    results,
  };

  await mkdir(ROOT, { recursive: true });
  await writeFile(RESULTS_FILE, `${ JSON.stringify(output, null, 2) }\n`);
  const historySummary = {
    date: output.environment.date,
    platform: output.environment.platform,
    browser: output.environment.browser,
    versions: output.environment.versions,
    results: Object.fromEntries(SCENARIOS.map((scenario) => [
      scenario,
      Object.fromEntries(LIBS.map((lib) => {
        const entry = results[ scenario ][ lib ];
        return [
          lib,
          {
            mountMs: entry.mountMs,
            scrollFps: entry.scrollFps,
            jumpLatencyMs: entry.jumpLatencyMs,
            smoothJumpLatencyMs: entry.smoothJumpLatencyMs,
            dragLatencyMs: entry.dragLatencyMs,
          },
        ];
      })),
    ])),
  };
  await appendFile(resolve(ROOT, 'history.jsonl'), `${ JSON.stringify(historySummary) }\n`);

  const rows = [];
  for (const scenario of SCENARIOS) {
    for (const lib of LIBS) {
      const entry = results[ scenario ][ lib ];
      const drag = entry.dragLatencyMs === null
        ? 'n/a'
        : entry.dragLatencyMs.toFixed(1);
      rows.push(`| ${ scenario } | ${ lib } | ${ entry.mountMs.toFixed(1) } | ${ entry.scrollFps.toFixed(1) } | ${ entry.maxFrameMs.toFixed(1) } | ${ entry.jumpLatencyMs.toFixed(1) } | ${ entry.smoothJumpLatencyMs.toFixed(1) } | ${ drag } |`);
    }
  }
  console.log([
    '| Scenario | Library | Mount (ms) | Scroll FPS | Max frame (ms) | Jump (ms) | Smooth jump (ms) | Drag (ms) |',
    '|---|---|---:|---:|---:|---:|---:|---:|',
    ...rows,
  ].join('\n'));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
