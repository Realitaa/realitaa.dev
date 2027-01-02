import type { APIRoute } from 'astro';
import { getPages } from '../content/pages';
import { getArticles, getProjects } from '../content/queries';
import { profile } from '../data';
import { type Locale, defaultLocale } from '../i18n/config';
import { localePath, t } from '../i18n/utils';

interface Link {
  title: string;
  href: string;
  note?: string;
}

const resume = (locale: Locale): Link[] =>
  profile.resumeUrl
    ? [{ title: t(locale, 'contact.resume'), href: profile.resumeUrl[locale] }]
    : [];

/** A summary of the site for AI agents, in the format of https://llmstxt.org. */
export const GET: APIRoute = async ({ site }) => {
  const indexed = new Set(
    (await getPages()).filter((page) => page.indexed).map(({ path }) => path),
  );

  // Samples and empty lists stay out, as they do in the sitemap.
  const pageLinks = (links: Link[]) => links.filter(({ href }) => indexed.has(href));

  const mainPages = (locale: Locale) =>
    pageLinks([
      {
        title: t(locale, 'about.title'),
        href: localePath(locale, '/about'),
        note: t(locale, 'about.metaDescription'),
      },
      {
        title: t(locale, 'work.title'),
        href: localePath(locale, '/work'),
        note: t(locale, 'work.lede'),
      },
      {
        title: t(locale, 'writing.title'),
        href: localePath(locale, '/writing'),
        note: t(locale, 'writing.lede'),
      },
      {
        title: t(locale, 'tools.title'),
        href: localePath(locale, '/tools'),
        note: t(locale, 'tools.lede'),
      },
      {
        title: t(locale, 'credentials.title'),
        href: localePath(locale, '/credentials'),
        note: t(locale, 'credentials.lede'),
      },
    ]);

  const projects = async (locale: Locale) =>
    pageLinks(
      (await getProjects(locale)).map(({ data }) => ({
        title: data.title,
        href: localePath(locale, `/work/${data.slug}`),
        note: data.summary,
      })),
    );

  const articles = async (locale: Locale) =>
    pageLinks(
      (await getArticles(locale)).map(({ data }) => ({
        title: data.title,
        href: localePath(locale, `/writing/${data.slug}`),
        note: data.summary,
      })),
    );

  const section = (heading: string, links: Link[]) =>
    links.length === 0
      ? []
      : [
          [
            `## ${heading}\n`,
            ...links.map(
              ({ title, href, note }) =>
                `- [${title}](${new URL(href, site).href})${note ? `: ${note}` : ''}`,
            ),
          ].join('\n'),
        ];

  const body = [
    `# ${profile.name}`,
    `> ${t(defaultLocale, 'site.description')}`,
    ...section('Pages', [...mainPages('en'), ...resume('en')]),
    ...section(t('en', 'work.title'), await projects('en')),
    ...section(t('en', 'writing.title'), await articles('en')),
    ...section('Bahasa Indonesia', [
      ...mainPages('id'),
      ...resume('id'),
      ...(await projects('id')),
      ...(await articles('id')),
    ]),
    ...section(
      'Profiles',
      profile.socialLinks.flatMap(({ label, url }) => (url ? [{ title: label, href: url }] : [])),
    ),
  ].join('\n\n');

  return new Response(`${body}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
