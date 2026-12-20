import { isLocale } from '../i18n/config';

interface LocalizedEntry {
  id: string;
  data: {
    locale: string;
    translationKey: string;
    slug?: string;
  };
}

/**
 * Build-time integrity checks that a per-field Zod schema cannot express:
 * supported locale, unique slug per locale, unique translationKey per locale.
 * Runs over all entries, including drafts, so a draft cannot hide a collision.
 */
export function assertLocalizedEntries(collection: string, entries: LocalizedEntry[]): void {
  const slugs = new Map<string, string>();
  const keys = new Map<string, string>();

  for (const entry of entries) {
    const { locale, translationKey, slug } = entry.data;

    if (!isLocale(locale)) {
      throw new Error(`[${collection}] "${entry.id}" has unsupported locale "${locale}".`);
    }

    if (slug !== undefined) {
      const slugKey = `${locale}/${slug}`;
      const previous = slugs.get(slugKey);
      if (previous) {
        throw new Error(
          `[${collection}] duplicate slug "${slug}" for locale "${locale}": "${previous}" and "${entry.id}".`,
        );
      }
      slugs.set(slugKey, entry.id);
    }

    const keyId = `${locale}/${translationKey}`;
    const previousKey = keys.get(keyId);
    if (previousKey) {
      throw new Error(
        `[${collection}] duplicate translationKey "${translationKey}" for locale "${locale}": "${previousKey}" and "${entry.id}".`,
      );
    }
    keys.set(keyId, entry.id);
  }
}
