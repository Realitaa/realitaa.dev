import type { APIRoute } from 'astro';
import { getPages } from '../content/pages';

/** Written by hand, because the slugs of a page can differ between the languages. */
export const GET: APIRoute = async ({ site }) => {
  const url = (path: string) => new URL(path, site).href;
  const pages = (await getPages()).filter(({ indexed }) => indexed);

  const entries = pages.map(({ path, hreflangs, article }) => {
    const changed = article?.modified ?? article?.published;
    return [
      '  <url>',
      `    <loc>${url(path)}</loc>`,
      ...(changed ? [`    <lastmod>${changed.toISOString()}</lastmod>`] : []),
      ...hreflangs.map(
        ([code, href]) =>
          `    <xhtml:link rel="alternate" hreflang="${code}" href="${url(href)}"/>`,
      ),
      '  </url>',
    ].join('\n');
  });

  return new Response(
    [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
      ...entries,
      '</urlset>\n',
    ].join('\n'),
    { headers: { 'Content-Type': 'application/xml' } },
  );
};
