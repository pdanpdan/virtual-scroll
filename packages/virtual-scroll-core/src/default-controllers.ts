/**
 * Default-`DefaultReactivity` controller factories.
 *
 * React and vanilla consumers instantiate controllers without injecting a
 * reactivity provider; framework adapters that ship their own reactivity
 * import the lean `createListController` / `createTableController` /
 * `createMasonryController` factories directly so `DefaultReactivity` stays out
 * of their bundles.
 */

import type { CreateVirtualScrollListOptions, VirtualScrollListController } from './list-controller';
import type { CreateVirtualScrollMasonryOptions, VirtualScrollMasonryController } from './masonry-controller';
import type { CreateVirtualScrollTableOptions, VirtualScrollTableController } from './table-controller';

import { DefaultReactivity } from './default-reactivity';
import { createListController } from './list-controller';
import { createMasonryController } from './masonry-controller';
import { createTableController } from './table-controller';

/**
 * Creates a list controller with the built-in reactivity.
 */
export function createVirtualScrollList<T = unknown>(
  options: CreateVirtualScrollListOptions<T>,
): VirtualScrollListController<T> {
  return createListController(options, options.reactivity ?? new DefaultReactivity());
}

/**
 * Creates a table controller with the built-in reactivity.
 */
export function createVirtualScrollTable<T = unknown>(
  options: CreateVirtualScrollTableOptions<T>,
): VirtualScrollTableController<T> {
  return createTableController(options, options.reactivity ?? new DefaultReactivity());
}

/**
 * Creates a masonry controller with the built-in reactivity.
 */
export function createVirtualScrollMasonryComponent<T = unknown>(
  options: CreateVirtualScrollMasonryOptions<T>,
): VirtualScrollMasonryController<T> {
  return createMasonryController(options, options.reactivity ?? new DefaultReactivity());
}
