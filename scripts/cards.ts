/**
 * Writes the social cards to cards/, to look at them before publishing or to use them elsewhere.
 * `pnpm cards` writes all of them, `pnpm cards maganghub` only those with "maganghub" in the path.
 *
 * It runs the real build in a folder of its own, so a card here is the card that goes online, and
 * dist/ stays as it was.
 */
import { copyFile, glob, mkdir, mkdtemp, rm } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { build } from 'astro';

const root = join(import.meta.dirname, '..');
const target = join(root, 'cards');
const filters = process.argv.slice(2).map((filter) => filter.toLowerCase());

const cache = join(root, 'node_modules/.cache');
await mkdir(cache, { recursive: true });
const outDir = await mkdtemp(join(cache, 'cards-'));

try {
  await build({ root, outDir, logLevel: 'error' });

  const cards = (await Array.fromAsync(glob('**/*.png', { cwd: join(outDir, 'og') })))
    .filter((card) => filters.length === 0 || filters.some((filter) => card.includes(filter)))
    .toSorted();

  for (const card of cards) {
    const file = join(target, card);
    await mkdir(dirname(file), { recursive: true });
    await copyFile(join(outDir, 'og', card), file);
    console.log(relative(root, file));
  }

  if (cards.length === 0) {
    console.error(`No card matches "${filters.join(' ')}". Drafts have no card until published.`);
    process.exitCode = 1;
  } else {
    console.log(`\n${cards.length} card(s) written to cards/.`);
  }
} finally {
  await rm(outDir, { recursive: true, force: true });
}
