import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { locales } from './i18n/config';

const locale = z.enum(locales);
const translationKey = z.string().min(1);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug must be lowercase kebab-case');

// Path-based ids keep duplicate slugs as separate entries, so the integrity check can fail the build.
// Astro's default id is the frontmatter slug, which silently merges duplicates with only a warning.
const pathId = ({ entry }: { entry: string }) => entry.replace(/\.(md|mdx)$/, '');

const projects = defineCollection({
  loader: glob({
    pattern: '**/*.{md,mdx}',
    base: './src/content/projects',
    generateId: pathId,
  }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(1),
      slug,
      translationKey,
      locale,
      summary: z.string().min(1),
      category: z.string().min(1),
      technologies: z.array(z.string().min(1)),
      featured: z.boolean(),
      draft: z.boolean(),
      description: z.string().optional(),
      role: z.string().optional(),
      status: z.string().optional(),
      startDate: z.coerce.date().optional(),
      endDate: z.coerce.date().optional(),
      repositoryUrl: z.url().optional(),
      liveUrl: z.url().optional(),
      coverImage: image().optional(),
      order: z.number().int().optional(),
    }),
});

const writing = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/writing', generateId: pathId }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(1),
      slug,
      translationKey,
      locale,
      summary: z.string().min(1),
      category: z.string().min(1),
      tags: z.array(z.string().min(1)),
      pubDate: z.coerce.date(),
      featured: z.boolean(),
      draft: z.boolean(),
      updatedDate: z.coerce.date().optional(),
      coverImage: image().optional(),
      author: z.string().optional(),
    }),
});

const credentials = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/credentials', generateId: pathId }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(1),
      translationKey,
      locale,
      issuer: z.string().min(1),
      type: z.enum(['education', 'certification', 'achievement']),
      status: z.enum(['completed', 'exploring']).default('completed'),
      draft: z.boolean().default(false),
      issueDate: z.coerce.date().optional(),
      credentialId: z.string().optional(),
      verificationUrl: z.url().optional(),
      image: image().optional(),
      description: z.string().optional(),
      order: z.number().int().optional(),
    }),
});

export const collections = { projects, writing, credentials };
