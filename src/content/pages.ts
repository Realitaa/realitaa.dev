import { type CollectionEntry, getCollection } from 'astro:content';
import { type Locale, defaultLocale, locales } from '../i18n/config';
import { type Alternates, detailAlternates, localePath, pathsFor, t } from '../i18n/utils';
import { getArticles, getCredentials, getProjects } from './queries';

export interface Page {
  locale: Locale;
  /** The URL path, such as `/id/work/maganghub/`. */
  path: string;
  title: string;
  /** The translations a visitor can switch to. */
  alternates: Alternates;
  /** False keeps the page out of search engines and the sitemap. */
  indexed: boolean;
  /** The translations search engines may show, or none for a page they may not index. */
  hreflangs: [code: string, path: string][];
  /** The list a detail page belongs to. */
  parent?: { path: string; title: string };
  /** Set on case studies and articles. Only articles have dates we can stand behind. */
  article?: { published?: Date; modified?: Date };
}

/** Every page of the site. Layout, the sitemap, and the social cards all read from here. */
export async function getPages(): Promise<Page[]> {
  const pages = (await Promise.all(locales.map(pagesFor))).flat();
  const indexed = new Set(pages.filter((page) => page.indexed).map(({ path }) => path));
  return pages.map((page) => ({
    ...page,
    hreflangs: page.indexed ? hreflangs(page.alternates, indexed) : [],
  }));
}

/** `x-default` is the version for every other language. */
function hreflangs(alternates: Alternates, indexed: Set<string>): Page['hreflangs'] {
  const pairs = Object.entries(alternates).filter(([, path]) => indexed.has(path));
  const fallback = pairs.find(([code]) => code === defaultLocale);
  return fallback ? [...pairs, ['x-default', fallback[1]]] : pairs;
}

type Draft = Omit<Page, 'hreflangs'>;

async function pagesFor(locale: Locale): Promise<Draft[]> {
  const articles = await getArticles(locale);

  const page = (path: string, title: string, indexed = true): Draft => ({
    locale,
    path: localePath(locale, path),
    title,
    alternates: pathsFor(path),
    indexed,
  });
  const home = page('/', t(locale, 'hero.title'));
  const work = page('/work', t(locale, 'work.title'));
  // An empty list has nothing to find. It opens up with the first published article.
  const writing = page(
    '/writing',
    t(locale, 'writing.title'),
    articles.some(({ data }) => !data.placeholder),
  );
  const credentials = page('/credentials', t(locale, 'credentials.title'));

  const detail = <C extends 'projects' | 'writing' | 'credentials'>(
    parent: Draft,
    base: string,
    all: CollectionEntry<C>[],
    { data }: CollectionEntry<C>,
  ): Draft => ({
    locale,
    path: localePath(locale, `${base}/${data.slug}`),
    title: data.title,
    alternates: detailAlternates(all, { data }, base),
    indexed: !data.placeholder,
    parent: { path: parent.path, title: parent.title },
  });

  const [allProjects, allArticles, allCredentials] = await Promise.all([
    getCollection('projects'),
    getCollection('writing'),
    getCollection('credentials'),
  ]);

  return [
    home,
    work,
    writing,
    page('/tools', t(locale, 'tools.title')),
    credentials,
    page('/about', t(locale, 'about.title')),
    ...(await getProjects(locale)).map((entry) => ({
      ...detail(work, '/work', allProjects, entry),
      article: {},
    })),
    ...articles.map((entry) => ({
      ...detail(writing, '/writing', allArticles, entry),
      article: { published: entry.data.pubDate, modified: entry.data.updatedDate },
    })),
    // A certificate page is a few facts, and the credentials list already has them.
    ...(await getCredentials(locale)).map((entry) => ({
      ...detail(credentials, '/credentials', allCredentials, entry),
      indexed: false,
    })),
  ];
}
