import type { APIRoute, GetStaticPaths } from 'astro';
import { Fagus } from 'fagus';
import { type Locale, locales } from '../../i18n/config';
import { resumeHtml } from '../../resume/template';

/** Rendered by `astro build` into dist/, so no PDF is kept in the repository. */
export const getStaticPaths = (() =>
  locales.map((locale) => ({
    params: { file: `reza-mulia-putra-${locale}` },
    props: { locale },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute<{ locale: Locale }> = async ({ props }) => {
  const pdf = await Fagus.html(resumeHtml(props.locale)).accessible().render();
  if (pdf.pages !== 1) {
    throw new Error(
      `The ${props.locale} CV has ${pdf.pages} pages. Shorten src/resume/content.ts.`,
    );
  }
  return new Response(new Uint8Array(pdf.bytes), {
    headers: { 'Content-Type': 'application/pdf' },
  });
};
