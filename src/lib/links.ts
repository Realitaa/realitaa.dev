/** True when an href leads to another site: an http(s) URL whose origin is not the page's. */
export function isCrossOrigin(href: string, page: URL): boolean {
  const url = new URL(href, page);
  return (url.protocol === 'http:' || url.protocol === 'https:') && url.origin !== page.origin;
}

/** Anchor attributes for a link to another site: a new tab, and an airplane turned to the top right. */
export function externalLinkAttrs(
  href: string,
  page: URL,
): { target?: '_blank'; 'data-external'?: true } {
  return isCrossOrigin(href, page) ? { target: '_blank', 'data-external': true } : {};
}
