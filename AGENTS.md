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
- `pnpm lint`: oxlint, then eslint. Run one with `pnpm lint:ox` or `pnpm lint:eslint`.
- `pnpm format` / `pnpm format:check`: oxfmt, write or check.

No test runner or type checker is configured (`@astrojs/check` is not installed). Before calling work done, run `pnpm lint`, `pnpm format:check`, and `pnpm build`.

## Hard constraints

- Static output only: no SSR adapter, no `prerender = false`, no backend, database, or runtime API.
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

The site is still the Astro starter. The structure described in `PRD.md` is the target, not the current state.

- Routing is file-based from `src/pages/`. `index.astro` is the only route and renders `Welcome` inside `Layout`.
- `src/layouts/Layout.astro` is the HTML shell, with the starter `<title>` and a fixed `lang="en"`.
- `src/components/Welcome.astro` is starter content to be replaced.
- `src/styles/global.css` imports Tailwind v4, but only the lint config reads it. Tailwind has no Astro integration and no page imports the file, so utility classes have no effect yet.

## Lint behavior

- The `better-tailwindcss` rules run in both oxlint (`.oxlintrc.json`, via `jsPlugins`) and eslint (`eslint.config.mjs`). Both use `src/styles/global.css` as their entry point, so update both if it moves.
- `better-tailwindcss/no-unknown-classes` is a warning because `Welcome.astro` uses non-Tailwind classes. The two existing warnings are expected. Raise the rule to error when that component is replaced.

## Astro documentation

Check the guide for the installed version before working on:

- [Pages, dynamic routes, middleware](https://docs.astro.build/en/guides/routing/)
- [Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Framework components](https://docs.astro.build/en/guides/framework-components/)
- [Content collections](https://docs.astro.build/en/guides/content-collections/)
- [Styling and Tailwind](https://docs.astro.build/en/guides/styling/)
- [Internationalization](https://docs.astro.build/en/guides/internationalization/)
