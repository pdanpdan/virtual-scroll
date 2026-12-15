<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue';

import type { FrameworkTab, FrameworkTabId } from '#/lib/framework-selection';

import { useFrameworkSelection } from '#/lib/framework-selection';

const props = withDefaults(defineProps<{
  frameworks: FrameworkTab[];
  compact?: boolean;
}>(), {
  compact: false,
});

const selectedFramework = useFrameworkSelection();
const tabListRef = ref<HTMLElement | null>(null);

const active = computed<FrameworkTabId>(() => (
  props.frameworks.some(({ id }) => id === selectedFramework.value)
    ? selectedFramework.value
    : (props.frameworks[ 0 ]?.id ?? 'vue')
));

function select(id: FrameworkTabId) {
  selectedFramework.value = id;
}

function ensureActiveVisible(behavior: 'auto' | 'smooth' = 'auto') {
  const list = tabListRef.value;
  if (!list) {
    return;
  }
  const activeTab = list.querySelector<HTMLElement>('[aria-selected="true"]');
  if (!activeTab) {
    return;
  }
  const padding = 8;
  const listRect = list.getBoundingClientRect();
  const tabRect = activeTab.getBoundingClientRect();
  if (tabRect.left < listRect.left + padding) {
    list.scrollBy({
      left: tabRect.left - listRect.left - padding,
      behavior,
    });
  } else if (tabRect.right > listRect.right - padding) {
    list.scrollBy({
      left: tabRect.right - listRect.right + padding,
      behavior,
    });
  }
}

onMounted(() => {
  requestAnimationFrame(() => ensureActiveVisible());
});

watch(active, () => {
  nextTick(() => ensureActiveVisible('smooth'));
});
</script>

<template>
  <div
    ref="tabListRef"
    role="tablist"
    aria-label="Framework"
    class="framework-tabs"
    :class="{ 'framework-tabs--compact': compact, 'mb-4': !compact }"
  >
    <button
      v-for="framework in frameworks"
      :key="framework.id"
      type="button"
      role="tab"
      class="framework-tab"
      :class="{ 'framework-tab--active': active === framework.id }"
      :aria-selected="active === framework.id"
      @click="select(framework.id)"
    >
      <span class="framework-tab__indicator" aria-hidden="true">
        <svg
          v-if="active === framework.id"
          class="framework-tab__check"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="m3.2 8.3 3 3 6.6-6.7" />
        </svg>
        <span v-else class="framework-tab__dot" />
      </span>
      <span>{{ framework.label }}</span>
    </button>
  </div>
  <slot :active="active" />
</template>

<style scoped>
.framework-tabs {
  position: relative;
  display: inline-flex;
  flex-wrap: nowrap;
  align-items: center;
  gap: 0.25rem;
  max-inline-size: 100%;
  padding: 0.2rem;
  overflow-x: auto;
  border: 1px solid color-mix(in oklab, var(--color-base-content) 12%, transparent);
  border-radius: var(--radius-box);
  background-color: var(--color-base-200);
  scrollbar-width: thin;
  scrollbar-color: color-mix(in oklab, var(--color-base-content) 25%, transparent) transparent;
}

.framework-tabs--compact {
  display: flex;
  flex: 1 1 auto;
  min-inline-size: 0;
  padding: 0;
  border: 0;
  border-radius: 0;
  background-color: transparent;
  scrollbar-width: none;
}

.framework-tabs--compact::-webkit-scrollbar {
  display: none;
}

.framework-tab {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 0.35rem;
  min-block-size: 1.875rem;
  padding-inline: 0.65rem;
  border-radius: calc(var(--radius-box) - 1px);
  color: color-mix(in oklab, var(--color-base-content) 68%, transparent);
  font-size: 0.8125rem;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transition:
    background-color 120ms ease,
    color 120ms ease,
    box-shadow 120ms ease;
}

.framework-tab:not(.framework-tab--active):hover {
  background-color: color-mix(in oklab, var(--color-base-100) 65%, transparent);
  color: var(--color-base-content);
}

.framework-tab:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.framework-tab--active {
  background-color: var(--color-primary);
  color: var(--color-primary-content);
  box-shadow:
    inset 0 0 0 1px color-mix(in oklab, var(--color-primary-content) 22%, transparent),
    0 2px 7px color-mix(in oklab, var(--color-primary) 40%, transparent);
}

.framework-tab__indicator {
  display: grid;
  flex: none;
  place-items: center;
  inline-size: 1rem;
  block-size: 1rem;
}

.framework-tab__check {
  inline-size: 0.9rem;
  block-size: 0.9rem;
}

.framework-tab__dot {
  inline-size: 0.375rem;
  block-size: 0.375rem;
  border-radius: 999px;
  background-color: currentColor;
  opacity: 0.45;
}
</style>
