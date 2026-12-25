import { z } from 'astro/zod';
import domainsJson from './domains.json';
import navigationJson from './navigation.json';
import profileJson from './profile.json';
import technologiesJson from './technologies.json';
import toolsJson from './tools.json';

const localized = z.object({ en: z.string().min(1), id: z.string().min(1) });

/** Null means "not provided yet". The interface says so instead of rendering a dead link. */
export const profile = z
  .object({
    name: z.string().min(1),
    /** The name used on GitHub and in the domain. */
    alternateName: z.string().min(1),
    role: localized,
    /** `country` is an ISO 3166-1 code. */
    location: z.object({ city: z.string().min(1), country: z.string().length(2) }),
    affiliation: z.string().min(1),
    alumniOf: z.string().min(1),
    email: z.email().nullable(),
    resumeUrl: localized.nullable(),
    socialLinks: z.array(z.object({ label: z.string().min(1), url: z.url().nullable() })),
  })
  .parse(profileJson);

export const domains = z
  .array(z.object({ name: localized, summary: localized }))
  .min(1)
  .parse(domainsJson);

/** Rings of logos, nearest first. `icon` is an Iconify name such as `logos:php`. */
export const technologies = z
  .array(z.array(z.object({ name: z.string().min(1), icon: z.string().min(1) })).min(1))
  .min(1)
  .parse(technologiesJson);

/** Tools I made or use, in display order. Only my own may lack a URL, while they are unpublished. */
export const tools = z
  .array(
    z.discriminatedUnion('kind', [
      z.object({
        kind: z.literal('made'),
        name: localized,
        summary: localized,
        url: z.url().nullable(),
      }),
      z.object({ kind: z.literal('used'), name: localized, summary: localized, url: z.url() }),
    ]),
  )
  .parse(toolsJson);

export const navigation = z
  .array(
    z.object({
      href: z.string().startsWith('/'),
      key: z.enum(['nav.work', 'nav.writing', 'nav.tools', 'nav.credentials', 'nav.about']),
    }),
  )
  .parse(navigationJson);
