<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';

const props = withDefaults(defineProps<{
  source: string;
  lang?: string;
}>(), {
  lang: 'vue',
});

const html = ref('');
const failed = ref(false);

type ShikiHighlighter = Awaited<ReturnType<typeof import('shiki').createHighlighter>>;
let highlighterPromise: Promise<ShikiHighlighter> | null = null;

async function update() {
  if (typeof window === 'undefined') {
    return;
  }
  // A failed highlight must not leave the previous target's code on screen.
  html.value = '';
  failed.value = false;
  try {
    const { createCssVariablesTheme, createHighlighter } = await import('shiki');
    let promise = highlighterPromise;
    if (promise === null) {
      promise = createHighlighter({
        themes: [
          createCssVariablesTheme({
            name: 'css-variables',
            variablePrefix: '--shiki-',
            variableDefaults: {},
          }),
        ],
        langs: [
          'vue',
          'ts',
          'tsx',
          'js',
          'html',
          'css',
          'svelte',
        ],
      });
      highlighterPromise = promise;
    }
    const highlighter = await promise;
    html.value = highlighter.codeToHtml(props.source, {
      lang: props.lang,
      theme: 'css-variables',
    });
    failed.value = false;
  } catch {
    failed.value = true;
  }
}

onMounted(update);
watch(() => props.source, update);
</script>

<template>
  <div
    class="code-block overflow-auto"
    data-theme="dark"
  >
    <div v-if="html" class="shiki-container" v-html="html" />
    <pre v-else-if="failed" class="plain-code">{{ source }}</pre>
    <div v-else class="p-4 opacity-50 text-xs">Highlighting…</div>
  </div>
</template>

<style scoped>
.code-block {
  /* Matches CodeBlock.vue: all highlighted code is 14px. */
  font-size: 0.875rem;

  :deep(pre.shiki) {
    margin: 0;
    padding: 0.75rem 0;
    background-color: transparent !important;
    display: block;
    min-inline-size: max-content;
    line-height: 1.4;

    code {
      display: block;
      padding: 0;
    }

    .line {
      display: flex;
      padding: 0 1rem;

      & + .line {
        margin-block-start: -1.3em;
      }
    }
  }

  /* Empty source lines collapse to zero height because .line is a flex
     container with no flex items. Give them an nbsp placeholder so blank
     lines keep their full line height. */
  :deep(pre.shiki) .line:empty::before {
    content: '\00a0';
  }

  .plain-code {
    margin: 0;
    padding: 0.75rem 1rem;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    white-space: pre;
  }
}
</style>
