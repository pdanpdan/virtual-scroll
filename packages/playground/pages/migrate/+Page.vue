<script setup lang="ts">
import AppLink from '#/components/AppLink.vue';

const guides = [
  {
    href: '/migrate/from-tanstack-virtual',
    title: 'From TanStack Virtual',
    description: 'Move from @tanstack/vue-virtual or @tanstack/react-virtual to the component or headless API.',
  },
  {
    href: '/migrate/from-vue-virtual-scroller',
    title: 'From vue-virtual-scroller',
    description: 'Replace RecycleScroller / DynamicScroller with Vue VirtualScroll.',
  },
  {
    href: '/migrate/from-react-window',
    title: 'From react-window',
    description: 'Replace FixedSizeList / VariableSizeList with the React adapter.',
  },
];
</script>

<template>
  <div class="app-header-card">
    <div class="app-header-body">
      <div>
        <h1 class="text-primary">Migration Guides</h1>
        <p class="text-base @4xl:text-xl opacity-60 font-medium mt-1">
          Side-by-side mappings from common virtualizers to the shared engine and its framework adapters.
        </p>
      </div>
    </div>
  </div>

  <div class="grid grid-cols-1 @3xl:grid-cols-3 gap-4">
    <AppLink
      v-for="guide in guides"
      :key="guide.href"
      v-slot="{ href }"
      :href="guide.href"
    >
      <a
        :href
        class="card bg-base-300 border border-base-content/10 hover:border-primary transition-colors"
      >
        <div class="card-body p-4">
          <h2 class="card-title text-base">{{ guide.title }}</h2>
          <p class="text-sm opacity-70">{{ guide.description }}</p>
          <span class="link link-primary text-xs font-bold mt-auto">Read the guide</span>
        </div>
      </a>
    </AppLink>
  </div>
</template>
