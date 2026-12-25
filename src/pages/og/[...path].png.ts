import type { APIRoute, GetStaticPaths } from 'astro';
import { experimental_getFontFileURL, fontData } from 'astro:assets';
import satori from 'satori';
import sharp from 'sharp';
import { type Page, getPages } from '../../content/pages';
import { profile } from '../../data';
import { CARD_HEIGHT, CARD_WIDTH, cardPath } from '../../lib/card';
import { flightAt } from '../../lib/plane/flight';
import { drawPlane } from '../../lib/plane/svg';

/** The light theme, as in global.css. A card has no theme of its own to follow. */
const colors = {
  background: '#ffffee',
  text: '#1f1a14',
  primary: '#71533b',
  paperLit: [255, 253, 244],
  paperShade: [181, 158, 131],
};

export const getStaticPaths = (async () => {
  const pages = await getPages();
  return pages.map((page) => ({
    params: { path: cardPath(page.path).replaceAll(/^\/og\/|\.png$/g, '') },
    props: { page },
  }));
}) satisfies GetStaticPaths;

/** Paper between lit and shaded, mixed the way color-mix() does it on the page. */
const paper = (light: number) =>
  `rgb(${colors.paperLit.map((lit, i) => Math.round((lit * light + colors.paperShade[i] * (100 - light)) / 100)).join(' ')})`;

/** The hero airplane at rest, with the path it flew. The trail is heavier, so it survives a thumbnail. */
function plane(): string {
  const resting = flightAt(null, 0);
  const { parts, trail } = drawPlane(resting, resting.trail);
  return [
    ...trail.map(
      ({ d, opacity }) => `<path d="${d}" stroke-width="3" stroke-opacity="${opacity}"/>`,
    ),
    ...parts.flatMap(({ facets, creases }) => [
      ...facets.map(({ d, light }) => {
        const fill = paper(light);
        return `<path d="${d}" fill="${fill}" stroke="${fill}" stroke-width="0.8"/>`;
      }),
      ...creases.map(
        ({ d, weight }) =>
          `<path d="${d}" stroke-width="${1.5 * weight}" stroke-opacity="${0.35 + 0.55 * weight}"/>`,
      ),
    ]),
  ].join('');
}

async function fontFile(requestUrl: URL): Promise<ArrayBuffer> {
  const source = fontData['--font-card'][0]?.src[0]?.url;
  if (!source) throw new Error('The social cards need the --font-card file from astro.config.mjs.');
  const response = await fetch(experimental_getFontFileURL(source, requestUrl));
  return response.arrayBuffer();
}

/** The text column ends where the wing begins, so long titles and long words get smaller letters. */
const COLUMN = 620;

function titleSize(title: string): number {
  const longestWord = Math.max(...title.split(' ').map(({ length }) => length));
  return Math.min(title.length > 40 ? 60 : 84, COLUMN / (longestWord * 0.6));
}

const text = (style: object, children: string) => ({ type: 'div', props: { style, children } });

/** Satori draws letters as paths, so the image needs no installed fonts. */
async function words({ title }: Page, font: ArrayBuffer): Promise<string> {
  return satori(
    {
      type: 'div',
      props: {
        style: { display: 'flex', width: CARD_WIDTH, height: CARD_HEIGHT },
        children: [
          text(
            {
              position: 'absolute',
              top: 64,
              left: 72,
              width: COLUMN,
              color: colors.text,
              fontSize: titleSize(title),
              lineHeight: 1.1,
              letterSpacing: '-0.02em',
              textWrap: 'balance',
            },
            title,
          ),
          text(
            { position: 'absolute', right: 72, bottom: 96, color: colors.text, fontSize: 36 },
            profile.name,
          ),
          text(
            { position: 'absolute', right: 72, bottom: 56, color: colors.primary, fontSize: 28 },
            'realitaa.dev',
          ),
        ],
      },
    },
    {
      width: CARD_WIDTH,
      height: CARD_HEIGHT,
      fonts: [{ name: 'Google Sans', data: font, weight: 600, style: 'normal' }],
    },
  );
}

export const GET: APIRoute<{ page: Page }> = async ({ props, url }) => {
  const image = `<svg xmlns="http://www.w3.org/2000/svg" width="${CARD_WIDTH}" height="${CARD_HEIGHT}">
    <rect width="100%" height="100%" fill="${colors.background}"/>
    <g transform="translate(400 -20)" fill="none" stroke="${colors.primary}" stroke-width="1.8" stroke-linejoin="round">${plane()}</g>
    ${await words(props.page, await fontFile(url))}
  </svg>`;
  const png = await sharp(Buffer.from(image)).png({ palette: true }).toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
