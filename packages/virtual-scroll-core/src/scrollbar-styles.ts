/**
 * Scrollbar styles shared by the non-Vue adapters. Vue ships them in its
 * stylesheet; the other packages inject this once because they have no
 * stylesheet entry.
 */

let injected = false;

/** CSS for the track and thumb classes the scrollbar view model emits. */
export const VIRTUAL_SCROLL_SCROLLBAR_CSS = `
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
.virtual-scrollbar-thumb--vertical { inline-size: 100%; }
.virtual-scroll--hide-scrollbar { scrollbar-width: none; }
.virtual-scroll--hide-scrollbar::-webkit-scrollbar { display: none; }
.virtual-scrollbar-thumb--horizontal { block-size: 100%; }
`;

/** Injects the stylesheet once per document. */
export function ensureVirtualScrollbarStyles(doc: Document | undefined = typeof document === 'undefined'
  ? undefined
  : document): void {
  if (injected || !doc) {
    return;
  }
  if (doc.querySelector('style[data-virtual-scrollbar]')) {
    injected = true;
    return;
  }
  const style = doc.createElement('style');
  style.dataset.virtualScrollbar = '';
  style.textContent = VIRTUAL_SCROLL_SCROLLBAR_CSS;
  doc.head.append(style);
  injected = true;
}
