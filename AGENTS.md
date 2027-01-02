# AGENTS.md

Shared rules for every coding agent in this repository: a personal developer portfolio built with Astro 7, statically generated, in English and Indonesian.

## Sources of truth

Read the relevant one before starting. If code and document disagree, say so instead of guessing.

- [PRD.md](PRD.md): scope, routes, content model, localization, acceptance criteria, implementation order.
- [DESIGN.md](DESIGN.md): color tokens, typography, layout, motion, component rules. Required before any UI work.

## Commands

Use pnpm. Node >= 22.23.4.

- `pnpm astro dev --background`: start the dev server. Always use background mode, then manage it with `pnpm astro dev status`, `logs`, or `stop`.
- `pnpm build`: production build to `dist/`. `pnpm preview` serves it.
- `pnpm cards [filter]`: write the social cards to `cards/` (git-ignored) to check them. The build makes its own, so never commit these.
- `pnpm lint`: oxlint, then eslint. Run one with `pnpm lint:ox` or `pnpm lint:eslint`.
- `pnpm format` / `pnpm format:check`: oxfmt, write or check.

No test runner or type checker is configured (`@astrojs/check` is not installed). Before calling work done, run `pnpm lint`, `pnpm format:check`, and `pnpm build`.

## Hard constraints

- Static output only: no SSR adapter, no `prerender = false`, no backend, database, or runtime API. One exception, approved by the owner: `MagangHubStats.astro` reads the public MagangHub statistics in the visitor's browser. Do not add other runtime requests.
- Add a dependency or client-side framework only when a requirement needs it.
- Never fabricate projects, results, metrics, or credentials. Mark placeholder content clearly and keep it isolated.
- No hardcoded interface text in components once the `src/i18n/` dictionary exists. Every label needs `en` and `id`.
- Never copy English content into an `id` entry. A missing translation falls back as the PRD describes.

## Skills

Load the matching skill before starting the work, not after.

| Task                                             | Skill                         |
| ------------------------------------------------ | ----------------------------- |
| Any HTML, CSS, or client-side JS                 | `modern-web-guidance`         |
| Any UI, user-facing copy, or code comment work   | `antislop` (core, load first) |
| Color, layout, components, motion                | `antislop-ui`                 |
| Contrast, keyboard, focus, states                | `antislop-human`              |
| Responsive layout and tap targets                | `antislop-layoutmobile`       |
| Headlines, CTAs, page copy, articles             | `antislop-copywriting`        |
| Cleaning up code comments                        | `antislop-code`               |
| Rebuilding from a screenshot, link, or recording | `antislop-pixel`              |

- A new page or section normally needs `modern-web-guidance`, `antislop`, `antislop-ui`, `antislop-human`, and `antislop-layoutmobile`.
- Skip them for config, tooling, schema, and data-only work.
- `DESIGN.md` sets the direction; antislop filters the result. If they conflict, ask the owner.
- Skills live in `.agents/skills/`, which is git-ignored and pinned by `skills-lock.json`. Do not edit them or treat them as project code. If the folder is missing, restore it with `npx skills install`.

## Architecture

Both locales are built: English at the root, Indonesian under `/id/`. Each page is a view in `src/views/` that takes a `locale` prop; the thin routes in `src/pages/` and `src/pages/id/` pass `en` or `id` to it. Build links with `localePath()` from `src/i18n/utils.ts`, never with a bare `/` path. It adds the trailing slash that `trailingSlash: 'always'` requires.

- Routing is file-based from `src/pages/`. Pages stay thin: they load entries through `src/content/queries.ts` (locale filter, drafts, order, integrity checks) and pass them to components.
- `getPages()` in `src/content/pages.ts` lists every page with its translations and whether search engines may index it. `Layout.astro` (robots, canonical, hreflang), the sitemap, the social cards, and `src/lib/schema.ts` (JSON-LD) read it. Add a new page there, or the build fails.
- `src/pages/llms.txt.ts` writes `/llms.txt` for AI agents from the same content and dictionary. Projects and articles appear by themselves. Add a new main page to its `mainPages` list.
- Social cards are PNGs made at build time by `src/pages/og/[...path].png.ts` with Satori and sharp. `src/lib/card.ts` maps a page to its card.
- `public/_headers` sets caching and robots headers on Cloudflare Pages.
- `src/data/*.json` holds profile, navigation, domains, tools, and technologies (logo names from Iconify, rendered by `astro-icon`), validated in `src/data/index.ts`. `resumeUrl` has one path per locale. A `null` contact field renders as "Not added yet", never as a dead link. In `tools.json`, only a `made` tool may have a `null` URL, shown as "Not published yet".
- Entries with `placeholder: true` are samples: labelled in the UI and `noindex`. Replace them before launch.
- Case studies are Markdown. Use `.mdx` only when one needs a component, as `maganghub.mdx` does with `src/components/work/MagangHubStats.astro`.
- A Markdown image with a title becomes a figure with that title as its caption: `![alt](image.png "Caption")`. `src/lib/figure.ts` does this, set up in `astro.config.mjs`.
- The CV is a PDF made at build time: `src/resume/` holds its text and template, and `src/pages/cv/[file].pdf.ts` renders it with Fagus, a native binary installed as an optional dependency. The build fails if a CV is longer than one page. Never commit the PDF.
- `src/lib/plane/` is the paper airplane. `geometry.ts` describes it once. `svg.ts` draws it at build time, `scene.ts` renders the hero, `flight.ts` is the one curve the airplane flies (its trail is the part already flown), `gl.ts` is the WebGL layer under it, and `element.ts` is the `<live-plane>` element that runs it in the hero, in the technology orbit, and over the airfield, where `passes.ts` sets its path.
- `src/lib/ground.ts` is the rolling ground on top of the footer. `SiteFooter.astro` draws it, and `Airfield.astro` (homepage) puts the tower and vehicles on the same curve, so change the shape only there.
- `Scrollbar.astro` replaces the page's scrollbar for fine pointers, switched on by the `data-virtual-scrollbar` attribute that `Layout.astro` sets before first paint. Inner scroll areas keep native ones, colored in `global.css`.
- Every animated part has a still version in the HTML, shown for reduced motion, missing WebGL, or missing JavaScript. Keep it that way.
- Page transitions are cross-document view transitions, set up in `Layout.astro` and `global.css`. `src/lib/courier.ts` holds a link click back while the airplane (`Courier.astro`) flies to the middle of the screen. It hands the flight over in `sessionStorage`, and `courier.ts` on the next page draws the rest of it live, up to the `[data-plane-stage]` there. `plane/voyage.ts` holds the curves and the trail. On back and forward, elements with the same `data-title` path are paired.
- The CSS minifier merges `animation-timeline: view()` into the `animation` shorthand, which browsers reject. Pass it through a custom property, as `Contact.astro` does.
- `src/styles/global.css` holds the tokens as `light-dark()` pairs and the shared utilities (`type-*`, `button-*`, `prose`, `page-gutter`). The theme toggle only changes `<meta name="color-scheme">`.
- Fonts are configured in `astro.config.mjs`. The build downloads them, so the first build needs network access.

## Lint behavior

- The `better-tailwindcss` rules run in both oxlint (`.oxlintrc.json`, via `jsPlugins`) and eslint (`eslint.config.mjs`). Both use `src/styles/global.css` as their entry point, so update both if it moves.
- `better-tailwindcss/no-unknown-classes` is an error. Define custom classes with `@utility` in `global.css`, or target data attributes in scoped styles.

## Astro documentation

Check the guide for the installed version before working on:

- [Pages, dynamic routes, middleware](https://docs.astro.build/en/guides/routing/)
- [Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Framework components](https://docs.astro.build/en/guides/framework-components/)
- [Content collections](https://docs.astro.build/en/guides/content-collections/)
- [Styling and Tailwind](https://docs.astro.build/en/guides/styling/)
- [Internationalization](https://docs.astro.build/en/guides/internationalization/)
