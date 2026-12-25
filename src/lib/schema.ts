import type { Page } from '../content/pages';
import { domains, profile } from '../data';
import { type Locale, locales } from '../i18n/config';
import { localePath, t } from '../i18n/utils';

interface Context {
  site: URL;
  description: string;
  image: string;
}

/** The same identifier on every page, so search engines read one person and not several. */
const personId = (site: URL) => new URL('/#person', site).href;

const person = (locale: Locale, site: URL) => ({
  '@type': 'Person',
  '@id': personId(site),
  name: profile.name,
  alternateName: profile.alternateName,
  url: site.href,
  description: t(locale, 'site.description'),
  jobTitle: profile.role[locale],
  address: {
    '@type': 'PostalAddress',
    addressLocality: profile.location.city,
    addressCountry: profile.location.country,
  },
  affiliation: { '@type': 'CollegeOrUniversity', name: profile.affiliation },
  alumniOf: { '@type': 'EducationalOrganization', name: profile.alumniOf },
  knowsAbout: domains.map(({ name }) => name[locale]),
  sameAs: profile.socialLinks.flatMap(({ url }) => url ?? []),
});

/** Structured data for a page. It repeats what the site already says, and nothing else. */
function schemaFor(page: Page, { site, description, image }: Context): object[] {
  const { locale, path, title, parent, article } = page;
  const url = new URL(path, site).href;
  const home = localePath(locale, '/');

  if (path === home) {
    return [
      {
        '@type': 'WebSite',
        '@id': new URL('/#website', site).href,
        url: site.href,
        name: profile.name,
        alternateName: [profile.alternateName, site.hostname],
        inLanguage: locales,
        publisher: { '@id': personId(site) },
      },
      person(locale, site),
    ];
  }

  if (path === localePath(locale, '/about')) {
    return [{ '@type': 'ProfilePage', url, inLanguage: locale, mainEntity: person(locale, site) }];
  }

  if (!parent) return [];
  const trail = [{ title: profile.name, path: home }, parent, { title, path }];
  return [
    {
      '@type': 'BreadcrumbList',
      itemListElement: trail.map((step, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: step.title,
        item: new URL(step.path, site).href,
      })),
    },
    ...(article?.published
      ? [
          {
            '@type': 'BlogPosting',
            headline: title,
            description,
            url,
            image,
            inLanguage: locale,
            datePublished: article.published.toISOString(),
            dateModified: (article.modified ?? article.published).toISOString(),
            author: {
              '@type': 'Person',
              '@id': personId(site),
              name: profile.name,
              url: site.href,
            },
          },
        ]
      : []),
  ];
}

/** Ready for a script element, or null when a page has nothing to declare. */
export function schemaJson(page: Page, context: Context): string | null {
  const graph = schemaFor(page, context);
  if (graph.length === 0) return null;
  // An escaped "<" keeps text such as "</script>" from ending the element early.
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll(
    '<',
    String.raw`\u003c`,
  );
}
