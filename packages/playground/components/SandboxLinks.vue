<script setup lang="ts">
import { computed } from 'vue';

import { SANDBOX_EXAMPLES } from '#/lib/sandbox-examples';

const props = defineProps<{
  example: keyof typeof SANDBOX_EXAMPLES;
}>();

const sandbox = computed(() => SANDBOX_EXAMPLES[ props.example ]);
</script>

<template>
  <div class="flex flex-wrap items-center gap-2">
    <form action="https://codesandbox.io/api/v1/sandboxes/define" method="post" target="_blank" rel="noopener">
      <input type="hidden" name="parameters" :value="sandbox.codeSandboxParameters" />
      <button type="submit" class="btn btn-sm btn-soft btn-info">
        Open in CodeSandbox
      </button>
    </form>
    <form action="https://stackblitz.com/run" method="post" target="_blank" rel="noopener">
      <input type="hidden" name="project[title]" :value="sandbox.title" />
      <input type="hidden" name="project[description]" :value="sandbox.description" />
      <input type="hidden" name="project[template]" value="html" />
      <input type="hidden" name="project[files][index.html]" :value="sandbox.html" />
      <button type="submit" class="btn btn-sm btn-soft btn-secondary">
        Open in StackBlitz
      </button>
    </form>
  </div>
</template>
