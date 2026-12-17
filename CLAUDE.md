# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Package manager is pnpm (`pnpm-lock.yaml`). Node >= 22.23.4.

- `pnpm dev` — dev server. AGENTS.md requires background mode: `pnpm astro dev --background`, then `pnpm astro dev status | logs | stop`.
- `pnpm build` — production build to `dist/`.
- `pnpm preview` — serve the built `dist/`.
- `pnpm lint` — runs `oxlint .` then `eslint .`. Subsets: `pnpm lint:ox`, `pnpm lint:eslint`.
- `pnpm format` / `pnpm format:check` — oxfmt write / check.

There is no test runner configured. There is no single-test command to run.

## Lint and format setup

- `.oxfmtrc.json` — formatter (printWidth 100, single quotes, trailing commas).
- `.oxlintrc.json` — oxlint with `eslint-plugin-better-tailwindcss` loaded through `jsPlugins`.
- `eslint.config.mjs` — flat config: JS and typescript-eslint recommended, `eslint-plugin-astro` for `.astro` files, and the better-tailwindcss recommended rules.
- Tailwind rules read `src/styles/global.css` (`@import "tailwindcss";`) as the v4 entry point. Tailwind is installed but not yet used by the site.
- `better-tailwindcss/no-unknown-classes` is a warning on purpose: `src/components/Welcome.astro` uses starter-template classes (`button`, `box`) that are not Tailwind. Raise it to error after those are replaced.

## Architecture

This is a minimal Astro 7 site (`astro.config.mjs`, `tsconfig.json` extends `astro/tsconfigs/strict`). Routing is file-based from `src/pages/`:

- `src/pages/index.astro` is the only route. It renders the `Welcome` component inside the `Layout`.
- `src/layouts/Layout.astro` is the HTML shell (head, `<slot />`, global body/html reset). Its `<title>` is still the starter default "Astro Basics".
- `src/components/Welcome.astro` is starter content, meant to be replaced.
- `src/styles/global.css` is the Tailwind entry point, referenced only by lint config.
- `public/` holds static assets served from the root; `src/assets/` holds assets imported by components.

`.agents/skills/` contains vendored agent skills (antislop, antislop-ui, antislop-pixel, modern-web-guidance and others) that guide UI and web work. `skills-lock.json` pins them. Treat them as reference material, not project code.

## Conventions

- `AGENTS.md` lists the Astro docs to consult before adding pages, routes, middleware, framework components, content collections, i18n, or styling.
