# realitaa.dev

The portfolio of Reza Mulia Putra, full-stack developer and Computer Science student. It holds case studies, credentials, tools, writing, and a CV, in English and Indonesian.

Live at [realitaa.dev](https://realitaa.dev), with the Indonesian version under [/id/](https://realitaa.dev/id/).

## How it is built

- [Astro](https://astro.build) 7 with static output. There is no server, database, or client-side framework.
- [Tailwind CSS](https://tailwindcss.com) 4, with a light and a dark theme.
- Markdown and MDX for the content, checked against a schema at build time.
- A paper airplane that flies through the hero and between pages. It has a still version for reduced motion, missing WebGL, or missing JavaScript.
- A CV rendered to PDF during the build by [Fagus](https://www.npmjs.com/package/fagus), one file per language.

The MagangHub case study reads its public statistics in the visitor's browser. It is the only runtime API request on the site.

## Run it locally

You need Node.js 22.23.4 or newer and [pnpm](https://pnpm.io). The first build downloads the fonts, so it needs a network connection.

```sh
pnpm install
pnpm dev
```

The site opens at `http://localhost:4321`.

| Command             | What it does                             |
| ------------------- | ---------------------------------------- |
| `pnpm dev`          | Start the development server             |
| `pnpm build`        | Build the site and both CVs into `dist/` |
| `pnpm preview`      | Serve the finished build                 |
| `pnpm cards`        | Write the social cards to `cards/`       |
| `pnpm lint`         | Run oxlint, then ESLint                  |
| `pnpm format`       | Format the files with oxfmt              |
| `pnpm format:check` | Check the formatting without changes     |

There is no test suite. Run `pnpm lint`, `pnpm format:check`, and `pnpm build` before committing.

## Where things are

```text
src/
├── content/      Case studies, credentials, and articles, in en/ and id/
├── data/         Profile, navigation, tools, and technologies
├── i18n/         Interface text in both languages
├── resume/       Text and template of the CV
├── pages/        Thin routes, with the Indonesian ones in id/
├── views/        The pages themselves, shared by both languages
├── components/   Parts used by the views
├── layouts/      The page shell
├── lib/          Paper airplane, ground, and Markdown figures
└── styles/       Color tokens and shared utilities
```

## Edit the content

**A case study** is one file per language in `src/content/projects/`. The two versions share a `translationKey`. Use `.mdx` only when the page needs a component. The fields are defined in [src/content.config.ts](src/content.config.ts).

**An image with a caption** is a Markdown image with a title, in its own paragraph:

```md
![Description of the image](image.webp 'Caption')
```

**The CV** is edited in [src/resume/content.ts](src/resume/content.ts). Each language must fit on one page, or the build fails.

**Social cards**, the images shown when a link is shared, need no editing. Every build makes one for each page from its title. To see them first, run `pnpm cards`, or `pnpm cards maganghub` for the pages with that word in their path. The design is in [src/pages/og/[...path].png.ts](src/pages/og/%5B...path%5D.png.ts).

**Interface text** goes in [src/i18n/ui.ts](src/i18n/ui.ts), in both languages.

## More documentation

- [PRD.md](PRD.md): scope, routes, and content model
- [DESIGN.md](DESIGN.md): colors, typography, layout, and motion
- [AGENTS.md](AGENTS.md): architecture notes and rules for coding agents
