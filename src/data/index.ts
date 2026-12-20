import { z } from 'astro/zod';
import domainsJson from './domains.json';
import navigationJson from './navigation.json';
import profileJson from './profile.json';

const localized = z.object({ en: z.string().min(1), id: z.string().min(1) });

/** Null means "not provided yet". The interface says so instead of rendering a dead link. */
export const profile = z
  .object({
    name: z.string().min(1),
    role: localized,
    email: z.email().nullable(),
    resumeUrl: z.string().min(1).nullable(),
    socialLinks: z.array(z.object({ label: z.string().min(1), url: z.url().nullable() })),
  })
  .parse(profileJson);

export const domains = z
  .array(z.object({ name: localized, summary: localized }))
  .min(1)
  .parse(domainsJson);

export const navigation = z
  .array(
    z.object({
      href: z.string().startsWith('/'),
      key: z.enum(['nav.work', 'nav.writing', 'nav.credentials', 'nav.about']),
    }),
  )
  .parse(navigationJson);
