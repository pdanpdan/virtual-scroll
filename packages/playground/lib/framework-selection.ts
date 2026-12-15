import { onMounted, ref, watch } from 'vue';

import type { Framework } from '#/lib/configurator/state';

import { frameworkOptions } from '#/lib/configurator/state';

export type FrameworkTabId = Framework | 'core';

export interface FrameworkTab {
  id: FrameworkTabId;
  label: string;
}

export const ADAPTER_FRAMEWORK_TABS: FrameworkTab[] = frameworkOptions
  .filter(({ value }) => value !== 'core')
  .map(({ value, label }) => ({
    id: value,
    label,
  }));

export const WORKSPACE_FRAMEWORK_TABS: FrameworkTab[] = frameworkOptions.map(({ value, label }) => ({
  id: value,
  label,
}));

const STORAGE_KEY = 'virtual-scroll:framework';
const VALID_IDS = new Set<string>(WORKSPACE_FRAMEWORK_TABS.map(({ id }) => id));
const selectedFramework = ref<FrameworkTabId>('vue');

if (typeof window !== 'undefined') {
  watch(selectedFramework, (value) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // Storage can be unavailable in private browsing or embedded contexts.
    }
  }, { flush: 'sync' });
}

let initialized = false;

export function isKnownFramework(value: unknown): value is FrameworkTabId {
  return typeof value === 'string' && VALID_IDS.has(value);
}

function readStoredFramework(): FrameworkTabId | undefined {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return isKnownFramework(stored)
      ? stored
      : undefined;
  } catch {
    return undefined;
  }
}

/** Shared, persisted framework selection used by every framework tab set. */
export function useFrameworkSelection() {
  if (!initialized) {
    onMounted(() => {
      if (initialized) {
        return;
      }
      initialized = true;
      const stored = readStoredFramework();
      if (stored) {
        selectedFramework.value = stored;
      }
    });
  }
  return selectedFramework;
}
