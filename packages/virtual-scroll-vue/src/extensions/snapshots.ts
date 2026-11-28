import type {
  SnapshotsExtension,
  SnapshotsExtensionOptions,
} from '@pdanpdan/virtual-scroll-core/extensions';

import { useSnapshotsExtension as createSnapshots } from '@pdanpdan/virtual-scroll-core/extensions';

import { withVueExtension } from '../reactivity';

export type { ScrollSnapshot, SnapshotsExtension, SnapshotsExtensionOptions } from '@pdanpdan/virtual-scroll-core/extensions';

export function useSnapshotsExtension<T = unknown>(
  options: SnapshotsExtensionOptions = {},
): SnapshotsExtension<T> {
  return withVueExtension(createSnapshots<T>(options)) as SnapshotsExtension<T>;
}
