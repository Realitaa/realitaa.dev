/** The size social networks ask for: 1.91 to 1. */
export const CARD_WIDTH = 1200;
export const CARD_HEIGHT = 630;

/** Where the social card of a page is served: `/work/` has `/og/work.png`, the homepage `/og/home.png`. */
export function cardPath(path: string): string {
  return `/og/${path.replaceAll(/^\/|\/$/g, '') || 'home'}.png`;
}
