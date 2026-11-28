import type { SizeMode } from './state';

/**
 * Generates the `itemSize`/`columnWidth` expression for the configurator's
 * four size modes. Shared by the Vue and adapter generators.
 */
export function sizeExpression(
  sizeMode: SizeMode,
  base: number,
  alt: number,
  min: number,
  max: number,
  item: boolean,
  isTs: boolean,
): string {
  const step = Math.max(1, Math.round((max - min) / 4));
  switch (sizeMode) {
    case 'fixed':
      return `${ base }`;
    case 'pattern':
      return `[${ base }, ${ alt }]`;
    case 'function':
      return isTs
        ? item
          ? `(_item: Item, index: number) => ${ min } + (index % ${ step }) * 4`
          : `(index: number) => ${ min } + (index % ${ step }) * 4`
        : `(item, index) => ${ min } + (index % ${ step }) * 4`;
    case 'dynamic':
      return 'null';
  }
}
