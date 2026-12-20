import { type CollectionEntry, getCollection } from 'astro:content';
import type { Locale } from '../i18n/config';
import { assertLocalizedEntries } from './integrity';

const byOrder = (a: { data: { order?: number } }, b: { data: { order?: number } }) =>
  (a.data.order ?? Number.MAX_SAFE_INTEGER) - (b.data.order ?? Number.MAX_SAFE_INTEGER);

export async function getProjects(locale: Locale): Promise<CollectionEntry<'projects'>[]> {
  const all = await getCollection('projects');
  assertLocalizedEntries('projects', all);
  return all
    .filter(({ data }) => data.locale === locale && !data.draft)
    .toSorted((a, b) => byOrder(a, b) || a.data.title.localeCompare(b.data.title));
}

export async function getArticles(locale: Locale): Promise<CollectionEntry<'writing'>[]> {
  const all = await getCollection('writing');
  assertLocalizedEntries('writing', all);
  return all
    .filter(({ data }) => data.locale === locale && !data.draft)
    .toSorted((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export async function getCredentials(locale: Locale): Promise<CollectionEntry<'credentials'>[]> {
  const all = await getCollection('credentials');
  assertLocalizedEntries('credentials', all);
  return all
    .filter(({ data }) => data.locale === locale && !data.draft)
    .toSorted(
      (a, b) =>
        byOrder(a, b) || (b.data.issueDate?.valueOf() ?? 0) - (a.data.issueDate?.valueOf() ?? 0),
    );
}

export async function getNotes(locale: Locale): Promise<CollectionEntry<'notes'>[]> {
  const all = await getCollection('notes');
  assertLocalizedEntries('notes', all);
  return all.filter(({ data }) => data.locale === locale && !data.draft).toSorted(byOrder);
}
