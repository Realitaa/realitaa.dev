# PRD: Personal Developer Portfolio

Static, file-driven portfolio for a developer's work. Astro, SSG only, English (`en`, default) and Indonesian (`id`).

## Goals

- Credible engineering identity, shown through case studies, decisions, and writing, not tech-logo walls.
- Projects, writing, and credentials are content-driven.
- Deployable to any static host.

## Non-Goals

- Auth, database, backend API, CMS, SSR, server-side features.
- Animation beyond the paper plane motif in DESIGN.md, AI-themed decoration, fabricated metrics or credentials.

## Technical Constraints

- `output: "static"`. All pages prerendered. No SSR adapter. No `prerender = false`. One runtime exception: the MagangHub case study reads that project's public statistics API in the browser.
- Output must serve from any static HTTP server. No Node at runtime.
- TypeScript strict. All collection entries validated with Zod. Invalid content fails the build with a clear error.
- Two content strategies:
  - `src/data/*.json`: profile, navigation, tools, social links, education, skills, site config.
  - Astro Content Collections (Markdown/MDX): projects, writing, credentials.

## Routes

| `en`                                  | `id`                                        |
| ------------------------------------- | ------------------------------------------- |
| `/`                                   | `/id/`                                      |
| `/work`, `/work/[slug]`               | `/id/work`, `/id/work/[slug]`               |
| `/credentials`, `/credentials/[slug]` | `/id/credentials`, `/id/credentials/[slug]` |
| `/writing`, `/writing/[slug]`         | `/id/writing`, `/id/writing/[slug]`         |
| `/tools`                              | `/id/tools`                                 |
| `/about`                              | `/id/about`                                 |

- Slugs are per locale. Link them through a shared `translationKey`, never by matching slugs.
- Language switcher goes to the equivalent page if it exists, otherwise to that locale's archive or homepage. Never produce a broken link.

## Pages

- **Home:** hero (identity, positioning, CTAs to Work and Contact/Resume), 3–4 selected projects, 3–4 engineering domains, technologies in orbit around the paper plane, recent writing, credentials preview, contact. All data-driven.
- **Work:** all published projects, filter by category (not by language or framework), links to case studies.
- **Case study:** required sections: Overview, Context, Problem, Role and Contribution, Architecture, Engineering Decisions, Challenges, Results, Reflection. Optional sections (Testing, Deployment, Performance, AI-Assisted Workflow, Diagrams, References) render only when they have content. Separate individual from team contribution. Only list technologies actually used.
- **Credentials:** Education, Certifications, Achievements. Optional "Currently Exploring", never shown as a completed qualification. Sorted newest first unless ordered explicitly. Verification URL is optional.
- **Writing:** categories, tags, publish date, updated date when set, summary, reading time (computed at build), optional featured flag.
- **Article:** Markdown/MDX with heading hierarchy, syntax-highlighted code, tables, blockquotes, images with alt text, generated table of contents, references, related articles.
- **Tools:** one page of links in two groups, tools made by the owner and tools by others. Own tools are hosted elsewhere, never run on this site. No detail pages.
- **About:** background, education, philosophy, current interests, career direction, contact. Must not duplicate the homepage.

## Content Model

Each localized entry has a shared `translationKey` and its own `locale` and `slug`.

Layout:

```text
src/content/{projects,writing,credentials}/{en,id}/
src/data/
src/i18n/{ui.ts,utils.ts}
src/content.config.ts
```

Minimum fields:

- **Project:** `title`, `slug`, `translationKey`, `locale`, `summary`, `category`, `technologies[]`, `featured`, `draft`. Optional: `problem`, `contribution`, `description`, `role`, `status`, dates, `repositoryUrl`, `liveUrl`, `coverImage`, `order`.
- **Article:** `title`, `slug`, `translationKey`, `locale`, `summary`, `category`, `tags[]`, `pubDate`, `featured`, `draft`. Optional: `updatedDate`, `coverImage`, `author`.
- **Credential:** `title`, `slug`, `translationKey`, `locale`, `issuer`, `type` (`education` | `certification` | `achievement`). Optional: `issueDate`, `period`, `credentialId`, `verificationUrl`, `image`, `description`, `order`.
- **`placeholder`** (all collections, default `false`): marks sample content. It shows a visible "Sample" label, and its pages are `noindex`.
- **Profile** (JSON): `name`, `headline`, `summary`, `socialLinks[]`. Optional: `location`, `email`, `resumeUrl` (one path per locale), `avatar`.
- **Tool** (JSON): `name`, `kind` (`made` | `used`), `summary`, `url`. Only a `made` tool may have a `null` URL, shown as "Not published yet".

Build-time integrity:

- Required fields and supported locales validated.
- No duplicate slug within a collection and locale.
- Translation keys consistent across locales.
- Drafts excluded from output.
- All internal links resolve.

## Localization

- All UI text comes from a central dictionary (`src/i18n/ui.ts`). No hardcoded labels in components.
- Locale-aware date and number formatting. Correct `lang` per page.
- Each locale's pages get localized titles, descriptions, and Open Graph text.
- Missing translation: never build a broken route, never copy English into an `id` entry and label it Indonesian. The original locale must still build.
- Do not translate brand names, language/framework names, code, or technical identifiers.

## Visual Direction

- [DESIGN.md](DESIGN.md) is the source of truth for colors, typography, layout, motion, and components. Read it before any UI work.
- Ship light and dark themes. Follow the system preference by default, with a persistent toggle in the header.

## SEO

- Every page: unique title, meta description, canonical URL, Open Graph, `lang`.
- `hreflang` alternates for translated pages. No duplicate canonicals across locales.
- Every URL ends in a slash, the form the host serves without a redirect.
- Build-time `sitemap.xml` and `robots.txt`. The sitemap lists indexed pages only.
- Build-time `llms.txt`: a summary of the site for AI agents, with links to the indexed pages in both languages.
- `noindex`: sample content, credential detail pages (a few facts the credentials list already has), and the writing list while it is empty.
- Every page has its own social card, a 1200x630 image made at build time.
- Structured data only where accurate: the site and its owner on the homepage, a profile page on About, breadcrumbs on detail pages, and article data once an article is published.

## Accessibility and Performance

- WCAG 2.2 AA where practical: semantic HTML, keyboard-accessible nav and language switcher, visible focus, contrast, alt text, reduced motion.
- Mobile-first. No horizontal overflow. Single-column layouts on small screens.
- Minimal client JS. Only add a framework or hydration when an interaction truly needs it. Filtering may use client JS without a backend.
- Optimize images, lazy-load non-critical ones, avoid layout shift from images and fonts. Use local assets, avoid third-party scripts.

## Implementation Order

1. **Foundation:** Astro static output, strict TS, collections and Zod schemas, JSON config, i18n utils. Build passes.
2. **Routing and content:** layouts, localized routes, all pages, missing-translation behavior.
3. **Visual:** tokens, typography, components, responsive layouts, subtle motion, accessibility check.
4. **Quality:** SEO and hreflang checks, sitemap, asset optimization, production build, serve `dist/` statically, confirm no server required.

Build incrementally. Each phase must build before the next starts.

## Acceptance

- Static output, no SSR, no database or API dependency.
- All required routes and homepage sections render, in both locales where content exists.
- Internal links resolve. Missing translations handled safely.
- Correct `lang`, localized metadata, alternates.
- Responsive, keyboard accessible, no horizontal overflow, alt text present.
- Production build succeeds. `dist/` serves without Node.

## Agent Rules

- Read the repo and the installed Astro version before changing code. Follow current Astro docs for that version.
- Add dependencies only when a requirement needs them.
- Do not fabricate portfolio content, results, credentials, or metrics. Placeholder content must be clearly marked and isolated.
- Keep content separate from presentation. Keep components small.
- Verify with lint and a production build before calling work done.
