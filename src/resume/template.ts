import { profile } from '../data';
import type { Locale } from '../i18n/config';
import { resume } from './content';

const escape = (text: string) => text.replace(/[&<>"]/g, (char) => `&#${char.codePointAt(0)};`);
const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '');
const link = (url: string, text = bare(url)) => `<a href="${escape(url)}">${escape(text)}</a>`;

/** Print colors: the light theme's ink on white paper. */
const css = `
  @page { size: A4; margin: 15mm 17mm; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: Inter, sans-serif; font-size: 9.25pt; line-height: 1.45; color: #1f1a14; }
  a { color: #71533b; text-decoration: none; }
  h1 { font-size: 21pt; line-height: 1.15; letter-spacing: -0.02em; }
  h2 { font-size: 10.5pt; color: #71533b; padding-top: 2.5mm; border-top: 0.75pt dashed #8a8473; }
  h3 { font-size: 9.25pt; }
  .role { font-size: 11pt; margin-top: 1mm; }
  .contact { color: #66645a; margin-top: 2mm; }
  .summary { margin: 4mm 0 5mm; }
  section { display: grid; grid-template-columns: 34mm 1fr; margin-bottom: 4mm; }
  section > div { padding-top: 2.5mm; border-top: 0.75pt dashed #8a8473; }
  article + article { margin-top: 2.5mm; }
  .tight article + article { margin-top: 1mm; }
  .line { display: flex; justify-content: space-between; gap: 6mm; }
  .aside { color: #66645a; white-space: nowrap; }
`;

export function resumeHtml(locale: Locale): string {
  const { summary, headings, skills, ...groups } = resume[locale];
  const social = profile.socialLinks.filter(({ label }) => ['GitHub', 'LinkedIn'].includes(label));
  const contact = [
    'Medan, Indonesia',
    profile.email && link(`mailto:${profile.email}`, profile.email),
    link('https://realitaa.dev'),
    ...social.map(({ url }) => url && link(url)),
  ].filter(Boolean);

  const section = (heading: string, body: string, name = '') =>
    `<section class="${name}"><h2>${escape(heading)}</h2><div>${body}</div></section>`;
  const entries = (key: keyof typeof groups) =>
    groups[key]
      .map(
        ({ title, aside, detail, url }) => `<article>
          <div class="line"><h3>${url ? link(url, title) : escape(title)}</h3><p class="aside">${escape(aside)}</p></div>
          ${detail && `<p>${escape(detail)}</p>`}
        </article>`,
      )
      .join('');

  return `<!doctype html>
<html lang="${locale}">
  <head>
    <meta charset="utf-8" />
    <title>${escape(profile.name)}, CV</title>
    <style>${css}</style>
  </head>
  <body>
    <header>
      <h1>${escape(profile.name)}</h1>
      <p class="role">${escape(profile.role[locale])}</p>
      <p class="contact">${contact.join(' &nbsp;|&nbsp; ')}</p>
    </header>
    <p class="summary">${escape(summary)}</p>
    ${section(headings.projects, entries('projects'))}
    ${section(headings.experience, entries('experience'))}
    ${section(headings.education, entries('education'))}
    ${section(headings.certificates, entries('certificates'), 'tight')}
    ${section(
      headings.skills,
      skills
        .map(({ label, items }) => `<p><strong>${escape(label)}:</strong> ${escape(items)}</p>`)
        .join(''),
    )}
  </body>
</html>`;
}
