import type { HighlighterCore } from 'shiki/core';

type HighlightLang = 'bash' | 'html' | 'svelte' | 'ts' | 'tsx' | 'vue';

const LANGUAGE_LOADERS: Record<HighlightLang, () => Promise<unknown>> = {
  bash: () => import('shiki/langs/bash.mjs').then((module) => module.default),
  html: () => import('shiki/langs/html.mjs').then((module) => module.default),
  svelte: () => import('shiki/langs/svelte.mjs').then((module) => module.default),
  ts: () => import('shiki/langs/ts.mjs').then((module) => module.default),
  tsx: () => import('shiki/langs/tsx.mjs').then((module) => module.default),
  vue: () => import('shiki/langs/vue.mjs').then((module) => module.default),
};

let highlighterPromise: Promise<HighlighterCore> | undefined;
const languageLoads = new Map<HighlightLang, Promise<void>>();

function isHighlightLang(lang: string): lang is HighlightLang {
  return lang in LANGUAGE_LOADERS;
}

function loadLanguage(highlighter: HighlighterCore, lang: HighlightLang): Promise<void> {
  let pending = languageLoads.get(lang);
  if (!pending) {
    pending = Promise.resolve(LANGUAGE_LOADERS[ lang ]())
      .then((language) => highlighter.loadLanguage(language as Parameters<HighlighterCore[ 'loadLanguage' ]>[ 0 ]))
      .then(() => undefined)
      .catch((error) => {
        languageLoads.delete(lang);
        throw error;
      });
    languageLoads.set(lang, pending);
  }
  return pending;
}

async function getHighlighter() {
  if (!highlighterPromise) {
    highlighterPromise = (async () => {
      const [ { createCssVariablesTheme, createHighlighterCore }, { createJavaScriptRegexEngine } ] = await Promise.all([
        import('shiki/core'),
        import('shiki/engine/javascript'),
      ]);
      return createHighlighterCore({
        themes: [
          createCssVariablesTheme({
            name: 'css-variables',
            variablePrefix: '--shiki-',
            variableDefaults: {},
          }),
        ],
        engine: createJavaScriptRegexEngine(),
      });
    })();
  }
  return highlighterPromise;
}

/** Highlights raw source in the browser using the same CSS-variable theme as the build plugin. */
export async function highlightClient(code: string, lang: string): Promise<string> {
  if (lang === 'text' || lang === 'plaintext') {
    const lines = code
      .split('\n')
      .map((line) => `<span class="line">${ line
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;') }</span>`)
      .join('\n');
    return `<pre class="shiki"><code>${ lines }</code></pre>`;
  }
  const highlighter = await getHighlighter();
  const resolvedLang: HighlightLang = isHighlightLang(lang)
    ? lang
    : 'ts';
  await loadLanguage(highlighter, resolvedLang);
  return highlighter.codeToHtml(code, {
    lang: resolvedLang,
    theme: 'css-variables',
  });
}
