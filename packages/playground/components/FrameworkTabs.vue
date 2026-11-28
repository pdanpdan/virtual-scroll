<script setup lang="ts">
import { ref } from 'vue';

export interface FrameworkTab {
  id: string;
  label: string;
}

const props = defineProps<{
  frameworks: FrameworkTab[];
  /** Initially selected framework id. */
  initial?: string;
}>();

const active = ref(props.initial ?? props.frameworks[ 0 ]?.id ?? '');
</script>

<template>
  <div role="tablist" class="tabs tabs-box tabs-sm mb-4">
    <button
      v-for="framework in frameworks"
      :key="framework.id"
      type="button"
      role="tab"
      class="tab"
      :class="{ 'tab-active': active === framework.id }"
      :aria-selected="active === framework.id"
      @click="active = framework.id"
    >
      {{ framework.label }}
    </button>
  </div>
  <slot :active="active" />
</template>
