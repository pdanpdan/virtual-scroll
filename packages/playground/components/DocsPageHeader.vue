<script setup lang="ts">
import { usePageContext } from 'vike-vue/usePageContext';
import { computed } from 'vue';

import AppLink from '#/components/AppLink.vue';
import AppLogo from '#/components/AppLogo.vue';
import CodeBlock from '#/components/CodeBlock.vue';
import FrameworkTabs from '#/components/FrameworkTabs.vue';
import OnThisPage from '#/components/OnThisPage.vue';
import { useDocsContext } from '#/lib/docs-context';
import { DOCS_PAGES } from '#/lib/docs-pages';
import { WORKSPACE_FRAMEWORK_TABS } from '#/lib/framework-selection';
import { matchHref } from '#/lib/url';

defineProps<{
  title: string;
  description: string;
}>();

const pageContext = usePageContext();
const { docs, docsPrompt } = useDocsContext();
const otherDocsPages = computed(() => DOCS_PAGES.filter((page) => !matchHref(page.path, pageContext.urlPathname)));
</script>

<template>
  <div class="app-header-card">
    <div class="app-header-body">
      <AppLogo class="shrink-0 size-24 hidden @4xl:block drop-shadow-lg" />
      <div>
        <h1 class="text-primary">{{ title }}</h1>
        <p class="text-base @4xl:text-xl opacity-60 font-medium mt-1">
          {{ description }}
        </p>
      </div>
    </div>
  </div>

  <div class="space-y-8">
    <div class="docs-sticky-top sticky top-28 lg:top-0 z-20 rounded-box border border-base-300 bg-base-200/95 shadow-md backdrop-blur-sm">
      <OnThisPage variant="popup" embedded />
      <div class="flex min-w-0 items-center gap-2 px-4 py-2 lg:pb-[7px] lg:pt-0 @4xl:gap-3">
        <span class="hidden shrink-0 text-xs font-semibold text-base-content/70 @4xl:inline @4xl:text-sm">
          Framework
        </span>
        <FrameworkTabs compact :frameworks="WORKSPACE_FRAMEWORK_TABS" />
      </div>
    </div>

    <section id="framework-guide" class="app-card p-4 @4xl:p-5">
      <div class="flex flex-col @4xl:flex-row @4xl:items-center @4xl:justify-between gap-3 mb-4">
        <div>
          <h2 class="text-base @4xl:text-lg font-bold">Documentation for your framework</h2>
          <p class="text-xs @4xl:text-sm opacity-70 mt-1 text-base-content">
            Shared engine concepts apply to every adapter. Examples, component surfaces, events and headless APIs below follow the selected framework.
          </p>
        </div>
        <a
          :href="docs.llms"
          target="_blank"
          rel="noopener"
          class="link link-primary text-xs @4xl:text-sm font-semibold whitespace-nowrap"
        >
          {{ docs.label }} compact reference
        </a>
      </div>
      <details class="rounded-box border border-base-content/10 bg-base-200">
        <summary class="cursor-pointer select-none px-3 py-2 text-xs @4xl:text-sm font-semibold">
          Copyable prompt for AI assistants
        </summary>
        <div class="px-3 pb-3">
          <CodeBlock class="docs-code-block mb-0" lang="text" :code="docsPrompt" plain />
        </div>
      </details>
    </section>

    <slot />

    <nav class="app-card p-4 @4xl:p-5" aria-label="More documentation">
      <h2 class="text-base @4xl:text-lg font-bold mb-3">More documentation</h2>
      <div class="grid grid-cols-1 @3xl:grid-cols-2 gap-3">
        <AppLink
          v-for="page in otherDocsPages"
          :key="page.path"
          v-slot="{ href }"
          :href="page.path"
        >
          <a
            :href
            class="block rounded-box border border-base-content/10 bg-base-200 p-3 hover:border-primary transition-colors"
          >
            <span class="block font-bold text-primary">{{ page.label }}</span>
            <span class="block text-xs opacity-70 mt-1">{{ page.description }}</span>
          </a>
        </AppLink>
      </div>
    </nav>
  </div>
</template>
