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
const QUERY_KEY = 'fw';
const VALID_IDS = new Set<string>(WORKSPACE_FRAMEWORK_TABS.map(({ id }) => id));
const selectedFramework = ref<FrameworkTabId>('vue');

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

function readUrlFramework(): FrameworkTabId | undefined {
  try {
    const value = new URLSearchParams(window.location.search).get(QUERY_KEY);
    return isKnownFramework(value)
      ? value
      : undefined;
  } catch {
    return undefined;
  }
}

function syncFrameworkToUrl(value: FrameworkTabId) {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    const url = new URL(window.location.href);
    if (value === 'vue') {
      if (!url.searchParams.has(QUERY_KEY)) {
        return;
      }
      url.searchParams.delete(QUERY_KEY);
    } else {
      if (url.searchParams.get(QUERY_KEY) === value) {
        return;
      }
      url.searchParams.set(QUERY_KEY, value);
    }
    window.history.replaceState(window.history.state, '', url);
  } catch {
    // History can be unavailable in embedded contexts.
  }
}

if (typeof window !== 'undefined') {
  watch(selectedFramework, (value) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // Storage can be unavailable in private browsing or embedded contexts.
    }
    syncFrameworkToUrl(value);
  }, { flush: 'sync' });
}

let initialized = false;

/** Shared, persisted framework selection used by every framework tab set. */
export function useFrameworkSelection() {
  onMounted(() => {
    if (!initialized) {
      initialized = true;
      // A shared link (`?fw=react`) wins over the stored preference.
      const initial = readUrlFramework() ?? readStoredFramework();
      if (initial && initial !== selectedFramework.value) {
        selectedFramework.value = initial;
      }
    }
    syncFrameworkToUrl(selectedFramework.value);
  });
  return selectedFramework;
}
