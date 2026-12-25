import { type Locale, defaultLocale } from './config';
import { type UiKey, ui } from './ui';

export function t(locale: Locale, key: UiKey): string {
  return ui[locale][key] ?? ui[defaultLocale][key];
}

export function formatDate(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-US', {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(date);
}

/**
 * The path for a locale: English stays at the root, Indonesian lives under /id.
 * Ends in a slash, before any #hash, because that is the URL the host serves without a redirect.
 */
export function localePath(locale: Locale, path: string): string {
  const [pathname = '/', hash] = path.split('#');
  const page = pathname.endsWith('/') ? pathname : `${pathname}/`;
  return `${locale === defaultLocale ? '' : `/${locale}`}${page}${hash ? `#${hash}` : ''}`;
}

/** The same page in every locale, keyed by locale. */
export function pathsFor(path: string): Record<Locale, string> {
  return { en: localePath('en', path), id: localePath('id', path) };
}

/** A page's path in each locale it exists in. */
export type Alternates = Partial<Record<Locale, string>>;

/** The same entry in each locale that has it, found through the shared translationKey. */
export function detailAlternates(
  entries: { data: { locale: Locale; translationKey: string; slug: string; draft: boolean } }[],
  entry: { data: { translationKey: string } },
  base: string,
): Alternates {
  return Object.fromEntries(
    entries
      .filter(({ data }) => data.translationKey === entry.data.translationKey && !data.draft)
      .map(({ data }) => [data.locale, localePath(data.locale, `${base}/${data.slug}`)]),
  );
}
