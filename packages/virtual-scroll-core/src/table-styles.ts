/**
 * Global styles the framework-neutral table component relies on.
 *
 * The Vue package ships equivalent scoped rules. Adapters call
 * {@link ensureVirtualScrollTableStyles} on mount; the style element is shared
 * by every table instance on the page.
 */

/** CSS injected once by the adapter table components. */
export const VIRTUAL_SCROLL_TABLE_CSS = `
.virtual-scroll-container {
  position: relative;
  block-size: 100%;
  inline-size: 100%;
  outline-offset: 1px;
  overflow-anchor: none;
}
.virtual-scroll-container:not(.virtual-scroll--window) {
  overflow: auto;
  overscroll-behavior: contain;
}
.virtual-scroll-container.virtual-scroll--table {
  display: block;
}
.virtual-scroll-container.virtual-scroll--masonry {
  position: relative;
  block-size: 100%;
  inline-size: 100%;
  overflow-anchor: none;
  overflow-y: auto;
  overflow-x: hidden;
  overscroll-behavior: contain;
  scrollbar-gutter: stable;
}
.virtual-scroll-container.virtual-scroll--masonry.virtual-scroll--hide-scrollbar {
  scrollbar-width: none;
  -ms-overflow-style: none;
}
.virtual-scroll-container.virtual-scroll--masonry.virtual-scroll--hide-scrollbar::-webkit-scrollbar {
  display: none;
}
.virtual-scroll--masonry .virtual-scroll-wrapper > .virtual-scroll-item {
  position: absolute;
  inset-block-start: 0;
  inset-inline-start: 0;
}
.virtual-scroll-container.virtual-scroll--horizontal,
.virtual-scroll-container.virtual-scroll--both {
  white-space: nowrap;
}
.virtual-scroll-container.virtual-scroll--hide-scrollbar {
  scrollbar-width: none;
  -ms-overflow-style: none;
}
.virtual-scroll-container.virtual-scroll--hide-scrollbar::-webkit-scrollbar {
  display: none;
}
.virtual-scroll-scrollbar-container {
  position: sticky;
  inset-block-start: 0;
  inset-inline-start: 0;
  inline-size: 100%;
  block-size: 0;
  z-index: 30;
  pointer-events: none;
  overflow: visible;
}
.virtual-scroll-scrollbar-viewport {
  position: absolute;
  inset-block-start: 0;
  inset-inline-start: 0;
  pointer-events: none;
}
.virtual-scroll-wrapper {
  contain: layout;
  position: relative;
}
.virtual-scroll--hydrated > .virtual-scroll-wrapper > .virtual-scroll-item {
  position: absolute;
  inset-block-start: 0;
  inset-inline-start: 0;
}
.virtual-scroll-item {
  display: grid;
  box-sizing: border-box;
  will-change: transform;
}
.virtual-scroll-item.virtual-scroll--debug {
  outline: 1px dashed rgba(255, 0, 0, 0.5);
  background-color: rgba(255, 0, 0, 0.05);
}
.virtual-scroll-item.virtual-scroll--debug:hover {
  background-color: rgba(255, 0, 0, 0.1);
  z-index: 100;
}
.virtual-scroll-debug-info {
  position: absolute;
  inset-block-start: 2px;
  inset-inline-end: 2px;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  font-size: 10px;
  padding: 2px 4px;
  border-radius: 4px;
  pointer-events: none;
  z-index: 100;
  font-family: monospace;
}
.virtual-scroll-spacer {
  pointer-events: none;
}
.virtual-scroll-header,
.virtual-scroll-footer {
  position: relative;
  z-index: 20;
}
.virtual-scroll-loading--hidden {
  visibility: hidden;
}
.virtual-scroll--sticky {
  position: sticky;
}
.virtual-scroll--sticky.virtual-scroll-header {
  inset-block-start: 0;
  inset-inline-start: 0;
  min-inline-size: 100%;
  box-sizing: border-box;
}
.virtual-scroll--sticky.virtual-scroll-footer {
  inset-block-end: 0;
  inset-inline-start: 0;
  min-inline-size: 100%;
  box-sizing: border-box;
}
.virtual-scroll--sticky.virtual-scroll-item {
  z-index: 10;
}
:is(tbody.virtual-scroll-wrapper, thead.virtual-scroll-header, tfoot.virtual-scroll-footer) {
  display: inline-flex;
  min-inline-size: 100%;
}
:is(tbody.virtual-scroll-wrapper, thead.virtual-scroll-header, tfoot.virtual-scroll-footer) > tr {
  display: inline-flex;
  min-inline-size: 100%;
}
:is(tbody.virtual-scroll-wrapper, thead.virtual-scroll-header, tfoot.virtual-scroll-footer) > tr > :is(td, th) {
  display: inline-block;
  align-items: center;
}
.virtual-scroll-flow-table {
  display: table;
  border-collapse: separate;
  border-spacing: 0;
  inline-size: max-content;
  table-layout: auto;
}
.virtual-scroll-flow-table.virtual-scroll--flow-fixed {
  table-layout: fixed;
}
.virtual-scroll--flow .virtual-scroll-wrapper {
  display: table-row-group;
}
.virtual-scroll--flow .virtual-scroll-wrapper > .virtual-scroll-item {
  position: static;
  display: table-row;
  will-change: auto;
}
.virtual-scroll--flow .virtual-scroll-wrapper > tr.virtual-scroll-spacer {
  display: table-row;
}
.virtual-scroll--flow .virtual-scroll-wrapper > tr.virtual-scroll-item > :is(td, th) {
  display: table-cell;
}
.virtual-scroll--flow .virtual-scroll-spacer--flow td {
  display: table-cell;
  padding: 0;
  border: 0;
  line-height: 0;
  font-size: 0;
}
.virtual-scroll--flow .virtual-scroll-header {
  display: table-header-group;
}
.virtual-scroll--flow .virtual-scroll-footer {
  display: table-footer-group;
}
.virtual-scroll--flow .virtual-scroll-wrapper > tr.virtual-scroll-item > td,
.virtual-scroll--flow .virtual-scroll-wrapper > tr.virtual-scroll-item > th {
  display: table-cell;
}
.virtual-scroll--flow .virtual-scroll-header > tr,
.virtual-scroll--flow .virtual-scroll-footer > tr {
  display: table-row;
}
.virtual-scroll--flow .virtual-scroll-header > tr > td,
.virtual-scroll--flow .virtual-scroll-header > tr > th,
.virtual-scroll--flow .virtual-scroll-footer > tr > td,
.virtual-scroll--flow .virtual-scroll-footer > tr > th {
  display: table-cell;
  align-items: center;
}
.virtual-scroll--active {
  outline: 2px solid currentColor;
  outline-offset: -2px;
}
.virtual-scroll-live-region {
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
.virtual-scrollbar-track {
  --vsi-scrollbar-bg: var(--vs-scrollbar-bg, light-dark(rgba(230, 230, 230, 0.9), rgba(30, 30, 30, 0.9)));
  --vsi-scrollbar-thumb-bg: var(--vs-scrollbar-thumb-bg, light-dark(rgba(0, 0, 0, 0.3), rgba(255, 255, 255, 0.3)));
  --vsi-scrollbar-thumb-hover-bg: var(--vs-scrollbar-thumb-hover-bg, light-dark(rgba(0, 0, 0, 0.6), rgba(255, 255, 255, 0.6)));
  --vsi-scrollbar-radius: var(--vs-scrollbar-radius, 4px);
  --vsi-scrollbar-size: var(--vs-scrollbar-size, 8px);
  position: absolute;
  contain: layout;
  background-color: var(--vsi-scrollbar-bg);
  border-radius: var(--vsi-scrollbar-radius);
  z-index: 30;
  transition: opacity 0.2s;
  user-select: none;
  -webkit-user-select: none;
  pointer-events: auto;
}
.virtual-scrollbar-track--vertical {
  inline-size: var(--vsi-scrollbar-size);
  inset-block-start: 2px;
  inset-inline-end: 2px;
}
.virtual-scrollbar-track--horizontal {
  block-size: var(--vsi-scrollbar-size);
  inset-inline-start: 2px;
  inset-block-end: 2px;
}
.virtual-scrollbar-thumb {
  position: absolute;
  background-color: var(--vsi-scrollbar-thumb-bg);
  border-radius: var(--vsi-scrollbar-radius);
  touch-action: none;
  pointer-events: auto;
  cursor: pointer;
}
.virtual-scrollbar-thumb:hover,
.virtual-scrollbar-thumb:active,
.virtual-scrollbar-thumb.virtual-scrollbar-thumb--active {
  background-color: var(--vsi-scrollbar-thumb-hover-bg);
}
.virtual-scrollbar-thumb--vertical {
  inline-size: 100%;
}
.virtual-scrollbar-thumb--horizontal {
  block-size: 100%;
}
`;

/**
 * Injects the shared table CSS once per document.
 *
 * @param doc - Document to inject into; defaults to the global document.
 */
export function ensureVirtualScrollTableStyles(doc: Document | null = typeof document === 'undefined'
  ? null
  : document): void {
  if (!doc || doc.querySelector('style[data-virtual-scroll-table]')) {
    return;
  }
  const style = doc.createElement('style');
  style.dataset.virtualScrollTable = '';
  style.textContent = VIRTUAL_SCROLL_TABLE_CSS;
  doc.head.append(style);
}
