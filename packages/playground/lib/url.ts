const BASE_URL = import.meta.env.BASE_URL;

const reMatchHref = /[^#\w\s-]/;

export function normalizeHref(href: string, addBase: boolean = true) {
  const hashIndex = href.indexOf('#');
  const path = hashIndex === -1
    ? href
    : href.slice(0, hashIndex);
  const hash = hashIndex === -1
    ? ''
    : href.slice(hashIndex);
  const url = addBase === true && path.startsWith(BASE_URL) === false
    ? `${ BASE_URL }/${ path }`
    : path;
  const split = url.split('/').filter((t) => t.length > 0);
  return `/${ split.join('/') }${ split.at(-1)?.includes('.')
    ? ''
    : '/' }${ hash }`;
}

export function matchHref(href: string, urlPathname: string) {
  const normalizedHref = normalizeHref(href, false);
  return urlPathname === href
    || urlPathname === normalizedHref
    || (normalizedHref !== '/' && typeof urlPathname === 'string' && urlPathname.startsWith(normalizedHref) && reMatchHref.test(urlPathname[ normalizedHref.length ]));
}
