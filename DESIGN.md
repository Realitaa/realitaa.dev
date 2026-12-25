---
version: alpha
name: Paper and Dusk
description: Modern editorial engineering for a personal developer portfolio. Cream paper by day, warm charcoal by night.
colors:
  # Light theme (default)
  background: '#ffffee'
  surface: '#F6F3E5'
  surface-strong: '#E9E3CF'
  text: '#1F1A14'
  muted: '#66645A'
  border: '#DDD7C3'
  border-strong: '#8A8473'
  primary: '#71533b'
  primary-hover: '#5A4029'
  on-primary: '#ffffee'
  # Dark theme: same roles, same names
  dark:
    background: '#24231F'
    surface: '#2F2E29'
    surface-strong: '#3A3933'
    text: '#F5F3E7'
    muted: '#B3AFA2'
    border: '#45433C'
    border-strong: '#7F7B6E'
    primary: '#74C0FC'
    primary-hover: '#A5D8FF'
    on-primary: '#24231F'
typography:
  display:
    fontFamily: Google Sans
    fontSize: 3.5rem
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: -0.02em
  display-mobile:
    fontFamily: Google Sans
    fontSize: 2.5rem
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: -0.02em
  h2:
    fontFamily: Google Sans
    fontSize: 2rem
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: -0.01em
  h3:
    fontFamily: Google Sans
    fontSize: 1.375rem
    fontWeight: 600
    lineHeight: 1.3
  article-title:
    fontFamily: Newsreader
    fontSize: 3rem
    fontWeight: 500
    lineHeight: 1.12
    letterSpacing: -0.01em
  article-title-mobile:
    fontFamily: Newsreader
    fontSize: 2.25rem
    fontWeight: 500
    lineHeight: 1.16
  lede:
    fontFamily: Newsreader
    fontSize: 1.375rem
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: Google Sans
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.6
  body-article:
    fontFamily: Google Sans
    fontSize: 1.125rem
    fontWeight: 400
    lineHeight: 1.7
  label:
    fontFamily: Google Sans
    fontSize: 0.9375rem
    fontWeight: 500
    lineHeight: 1.4
  meta:
    fontFamily: JetBrains Mono
    fontSize: 0.8125rem
    fontWeight: 400
    lineHeight: 1.5
  code:
    fontFamily: JetBrains Mono
    fontSize: 0.9375rem
    fontWeight: 400
    lineHeight: 1.65
rounded:
  none: 0px
  sm: 4px
  md: 8px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 40px
  2xl: 64px
  3xl: 96px
  4xl: 128px
  container: 1160px
  reading: 720px
motion:
  quick:
    duration: 120ms
    timingFunction: ease-out
  standard:
    duration: 200ms
    timingFunction: ease-out
components:
  page:
    backgroundColor: '{colors.background}'
    textColor: '{colors.text}'
    typography: '{typography.body}'
  page-dark:
    backgroundColor: '{colors.dark.background}'
    textColor: '{colors.dark.text}'
    typography: '{typography.body}'
  metadata:
    backgroundColor: '{colors.background}'
    textColor: '{colors.muted}'
    typography: '{typography.meta}'
  metadata-dark:
    backgroundColor: '{colors.dark.background}'
    textColor: '{colors.dark.muted}'
    typography: '{typography.meta}'
  button-primary:
    backgroundColor: '{colors.primary}'
    textColor: '{colors.on-primary}'
    typography: '{typography.label}'
    rounded: '{rounded.md}'
    padding: 12px 20px
    height: 44px
  button-primary-hover:
    backgroundColor: '{colors.primary-hover}'
    textColor: '{colors.on-primary}'
  button-primary-dark:
    backgroundColor: '{colors.dark.primary}'
    textColor: '{colors.dark.on-primary}'
    typography: '{typography.label}'
    rounded: '{rounded.md}'
    padding: 12px 20px
    height: 44px
  button-primary-dark-hover:
    backgroundColor: '{colors.dark.primary-hover}'
    textColor: '{colors.dark.on-primary}'
  button-secondary:
    backgroundColor: '{colors.background}'
    textColor: '{colors.primary}'
    typography: '{typography.label}'
    rounded: '{rounded.md}'
    padding: 12px 20px
    height: 44px
  button-secondary-dark:
    backgroundColor: '{colors.dark.background}'
    textColor: '{colors.dark.primary}'
    typography: '{typography.label}'
    rounded: '{rounded.md}'
    padding: 12px 20px
    height: 44px
  card:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.text}'
    rounded: '{rounded.md}'
    padding: 24px
  card-dark:
    backgroundColor: '{colors.dark.surface}'
    textColor: '{colors.dark.text}'
    rounded: '{rounded.md}'
    padding: 24px
  tag:
    backgroundColor: '{colors.surface-strong}'
    textColor: '{colors.text}'
    typography: '{typography.meta}'
    rounded: '{rounded.sm}'
    padding: 2px 8px
  tag-dark:
    backgroundColor: '{colors.dark.surface-strong}'
    textColor: '{colors.dark.text}'
    typography: '{typography.meta}'
    rounded: '{rounded.sm}'
    padding: 2px 8px
  divider:
    backgroundColor: '{colors.border}'
    height: 1px
  divider-dark:
    backgroundColor: '{colors.dark.border}'
    height: 1px
  control-outline:
    backgroundColor: '{colors.border-strong}'
    width: 1px
  control-outline-dark:
    backgroundColor: '{colors.dark.border-strong}'
    width: 1px
---

## Overview

Modern editorial engineering: part personal site, part technical publication, part clean documentation. Content leads, type carries hierarchy, decoration stays rare.

> Reading this as: developer portfolio for hiring managers and engineers, warm editorial style, dial ENERGY 2 / RHYTHM 2 / MOTION 3.

- **ENERGY 2:** cream page and large type give character without competing with the work.
- **RHYTHM 2:** one grid, section compositions change with the content.
- **MOTION 3:** the airplane is choreographed through the whole site. Text, buttons, and content blocks stay still, so motion always means the airplane and the small world around it: the orbit and the airfield.

**Identity motif: the paper plane.** One folded plane with a sweeping trail, in the primary color. Brown ink on paper by day, sky blue at dusk. It stands for the owner: curious, exploring, refined fold by fold. Let the airplane tell the story, and let the engineering speak for itself.

The motif changes form with the content. Do not repeat the same plane in every section.

| Area                | Form                                                      |
| ------------------- | --------------------------------------------------------- |
| Hero                | 3D plane in flight with a dashed, sweeping trail          |
| Selected work       | A small plane following one dashed path past each project |
| Engineering domains | Dashed headings fanning out from one starting point       |
| Technologies        | Logos circling the live hero plane, fainter further out   |
| Writing             | Dashed underline on hover                                 |
| Credentials         | Rules with a folded corner                                |
| Contact             | Planes passing a control tower that stands on the footer  |
| 404                 | The plane leaving the page                                |
| Between pages       | The plane flies to its place on the next page             |
| Social cards        | The hero plane at rest, its trail leaving the card        |

Avoid SaaS dashboard, AI landing page, and stock illustration looks.

## Colors

Both themes share role names. Top-level tokens are light; `colors.dark.*` are dark. Components use roles, never raw hex.

| Role             | Light     | Dark      | Use                                   |
| ---------------- | --------- | --------- | ------------------------------------- |
| `background`     | `#ffffee` | `#24231F` | Page. Light value is fixed.           |
| `surface`        | `#F6F3E5` | `#2F2E29` | Cards, code blocks                    |
| `surface-strong` | `#E9E3CF` | `#3A3933` | Tags, inline code, hover surfaces     |
| `text`           | `#1F1A14` | `#F5F3E7` | Headings and body                     |
| `muted`          | `#66645A` | `#B3AFA2` | Dates, captions, secondary copy       |
| `border`         | `#DDD7C3` | `#45433C` | Decorative dividers, card edges       |
| `border-strong`  | `#8A8473` | `#7F7B6E` | Boundaries of interactive controls    |
| `primary`        | `#71533b` | `#74C0FC` | Links, main action, focus ring, plane |
| `primary-hover`  | `#5A4029` | `#A5D8FF` | Hover and pressed state of `primary`  |
| `on-primary`     | `#ffffee` | `#24231F` | Text on a primary fill                |

The plane also uses two material colors, for its faces and small fold marks only: `paper-lit` (`#fffdf4` / `#eef5fa`) and `paper-shade` (`#b59e83` / `#54788f`).

### Contrast (WCAG 2.x)

Body text needs 4.5:1; control boundaries need 3:1.

| Pair                            | Light | Dark  |
| ------------------------------- | ----- | ----- |
| `text` on `background`          | 17.10 | 14.12 |
| `text` on `surface-strong`      | 13.45 | 10.40 |
| `muted` on `background`         | 5.88  | 7.17  |
| `muted` on `surface`            | 5.34  | 6.20  |
| `primary` on `background`       | 6.92  | 8.00  |
| `primary` on `surface`          | 6.28  | 6.92  |
| `on-primary` on `primary`       | 6.92  | 8.00  |
| `border-strong` on `background` | 3.69  | 3.72  |
| `border-strong` on `surface`    | 3.35  | 3.21  |

- `border` is below 3:1 by design. Never the only edge of a control.
- Do not place outlined controls on `surface-strong` (`border-strong` falls below 3:1).
- Never white on `#74C0FC` (1.96:1). Use `on-primary` on blue fills.

### Theme behavior

- Follow system preference on first visit; a header toggle overrides it and persists.
- Apply the theme before first paint and set `color-scheme` to match.
- Syntax highlighting needs light and dark themes; every token reaches 4.5:1 on `surface`.

## Typography

- **Google Sans:** interface, headings, body. Fallback `system-ui, sans-serif`.
- **Newsreader:** article titles, ledes, blockquotes only. Fallback `Georgia, serif`.
- **JetBrains Mono:** code, dates, tags. Never headings. Fallback `ui-monospace, monospace`.

Rules: use `-mobile` variants below 768px; sentence case, no wide-tracked uppercase; size and weight before color; `rem` units; self-host fonts, load only used weights, match fallback metrics.

## Layout

- Mobile first. Max width 1160px (`container`); article text 720px (`reading`).
- 12-column grid on desktop where needed; single column on phones.
- Gutters: 16px phone, 24px tablet, 40px desktop.
- Section gaps: 64px phone, 96–128px desktop. Items within a group: 16–24px.
- Vary composition by content: work as large entries, writing as a dated list, credentials as compact rows.
- One focal point per screen. No horizontal overflow; wide code and tables scroll in their own container.

## Elevation & Depth

Flat, like ink on paper. Depth from `surface` tones and 1px borders. No shadows, glows, glass, or gradients. The plane is the exception: its faces are lit and shaded so it reads as folded paper.

## Shapes

- `md` (8px): buttons, cards, images.
- `sm` (4px): tags, inline code.
- `none`: dividers, full-width sections.

No pill shapes.

## Motion & Micro-interaction

- `quick` (120ms): color, underline, border on hover and press.
- `standard` (200ms): small image transitions, mobile menu.
- Beyond CSS transitions, only the airplane moves:
  - Hero: it flies in once, drifts, leans towards the mouse, and can be thrown with a button.
  - Project route: driven by scroll position, never by time. Scrolling itself is never altered.
  - Technologies: rings of logos turn slowly clockwise, stop under the pointer, and stand still under reduced motion.
  - Domain headings: CSS scroll-driven, static where unsupported.
  - Airfield, homepage only: an airplane passes every few seconds, clouds drift sideways, and two vehicles drive along the ground. All of it stops off screen and stands still under reduced motion. Airplanes stay out of the contact text.
  - Page transitions, at least 1 second: the mark of the clicked link becomes the plane, which dips and climbs to the middle of the screen while the page fades. It sways there until the next page is ready, then flies on to its place in that header, or in the hero. The trail is always the path it flew, and settles into the resting trail as it lands. Header links have no mark, so there it comes in from the left edge. Back and forward bring it in from the left and carry a title into its heading. Plain navigation where unsupported or under reduced motion.
  - Page headers: the plane at rest sways like the hero.
- Hero plane: calm drift with no visible repeat. It runs only while on screen in a visible tab, and stays a still drawing under reduced motion.
- No scroll hijacking, parallax, custom cursors, loading screens, or other loops.
- Links rest in `link` (`#85684e` / `#629fce`) with a faint underline. On hover the text brightens and a bright line fills in from the left (`link-line`). Once the line is full, a small paper plane (`PaperIcon`, `link-mark`) fades in after the text and leaves as soon as the pointer does. Throw it is the only link without it.
- Under `prefers-reduced-motion: reduce`, remove movement; keep instant state changes. The hero then shows the static SVG of the same plane, as it does without WebGL or JavaScript.

## Voice & Content Strategy

- Plain, specific, first person. Problem, decision, trade-off.
- Name actions: "View case studies", "Email me". Not "Learn more" or "Get started".
- Never invent metrics, results, testimonials, or credentials. Mark gaps as placeholders.
- Interface exists in English and Indonesian. Controls grow with longer Indonesian labels.

## Components

Every interactive component has hover, active, and focus states in both themes; disabled looks disabled. Targets at least 44px high.

- **Focus ring:** 2px solid `primary`, 2px offset, `:focus-visible`.
- **Links:** `primary`, always underlined in running text; underline thickens on hover.
- **Buttons:** `button-primary` is the single main action per screen. `button-secondary`: 1px `primary` border, no fill, fills with `surface` on hover.
- **SiteHeader:** name, nav, language switcher, theme toggle. Contact is a text link. Current page marked by weight and underline. Phone menu closes with Escape.
- **LanguageSwitcher:** language names, not flags; marks current.
- **ThemeToggle:** real button with accessible name and state.
- **SiteFooter:** opens with wide, low hills instead of a straight rule, on `surface`. Name and summary, page links, then copyright, social links, and Back to top. The same on every page; only the homepage builds the airfield on it.
- **Container, SectionHeading:** shared width, gutters, heading rhythm.
- **ProjectCard:** name, problem, contribution, category, technologies. Featured gets a wider layout. No nested boxes.
- **ArticleListItem:** divider-separated row, not a card. Date in `meta`, then title and summary.
- **CredentialItem:** compact row: title, issuer, date. Verification link only when it exists.
- **Tool row:** divider-separated row: name as the link, its domain in `meta`, then the summary. No logos. Without a URL the name is plain text and the domain gives way to a status.
- **Metadata, TagList:** metadata in `muted`. Tags are neutral chips, never `primary`.
- **Category filter:** text buttons with `aria-pressed`; selected gets weight and underline. Empty result names the category and offers clearing.
- **TableOfContents:** sidebar on wide screens, collapsible block above the article on small ones.
- **Paper plane:** one per page, resting in the header area. The homepage tells the whole story, from launch to departure. Exactly one `[data-plane-stage]` per page. Seen from behind, above, and to the right, flying away. Decorative, `aria-hidden`. Shape, pose, and trail live in `src/lib/plane/geometry.ts`; the SVG and the WebGL scene both read from it.

Create a component only when it carries a responsibility.

## Do's and Don'ts

- Do use color roles so both themes share markup.
- Do verify each new color pair in both themes.
- Do group with whitespace and type before adding borders or surfaces.
- Do keep `primary` for actionable things and the plane.
- Don't change the light background from `#ffffee`.
- Don't use pure black, pure white, or white text on blue.
- Don't add logo walls, decorative code, fake terminals, or stock illustrations.
- Don't place a badge or label above the hero headline.
- Don't rely on color alone to show state.
