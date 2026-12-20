const WORDS_PER_MINUTE = 200;

/** Whole minutes, never below one. Code blocks count, since readers read them too. */
export function readingMinutes(markdown = ''): number {
  const words = markdown.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}
