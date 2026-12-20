/** Milliseconds from the click until the next page is requested. The page transition adds 700. */
const TAKE_OFF = 520;
const FLIGHT = 460;

/** The page a click leads to, or null when the browser should handle the click alone. */
function destination(event: MouseEvent, link: HTMLAnchorElement): string | null {
  if (event.defaultPrevented || event.button !== 0) return null;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
  if (link.hasAttribute('download') || (link.target && link.target !== '_self')) return null;
  const url = new URL(link.href, location.href);
  if (url.origin !== location.origin) return null;
  // Anchors on this page, and files such as a PDF, do not open another page.
  if (url.pathname === location.pathname && url.search === location.search) return null;
  if (/\.(?!html$)\w+$/.test(url.pathname)) return null;
  return url.href;
}

/** Keyframes from the clicked link to the middle of the screen, along a slight arc. */
function flightFrom(link: HTMLAnchorElement, courier: HTMLElement): Keyframe[] {
  const centreX = innerWidth / 2;
  const centreY = innerHeight / 2;
  // The header has no airplane marks, so there it comes in from the left edge of the screen.
  if (link.closest('body > header')) {
    return [
      { transform: `translate(${-centreX - courier.offsetWidth}px, 12vh) rotate(-6deg)` },
      { transform: 'none' },
    ];
  }
  const mark = link.querySelector('svg.link-mark')?.getBoundingClientRect();
  const box = link.getBoundingClientRect();
  // Touch screens never open the mark; it would have sat at the end of the text.
  const x = mark?.width ? mark.x + mark.width / 2 : mark ? box.right : box.x + box.width / 2;
  const y = mark?.width ? mark.y + mark.height / 2 : box.y + box.height / 2;
  const [dx, dy] = [x - centreX, y - centreY];
  const scale = 32 / courier.offsetWidth;
  return [
    { transform: `translate(${dx}px, ${dy}px) rotate(24deg) scale(${scale})` },
    {
      offset: 0.5,
      transform: `translate(${dx * 0.42}px, ${dy * 0.42 - 40}px) rotate(-5deg) scale(${(1 + scale) / 2})`,
    },
    { transform: 'translate(0, 0) rotate(0) scale(1)' },
  ];
}

/**
 * Sends the airplane ahead of every click that opens another page of this site. Browsers without
 * cross-document view transitions, and people who ask for less motion, get a plain navigation.
 */
export function startCourier(): void {
  const courier = document.querySelector<HTMLElement>('[data-courier]');
  if (!courier || !('onpagereveal' in window)) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  let next: string | null = null;
  let timer = 0;

  document.addEventListener('click', (event) => {
    const link =
      event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href]');
    const url = link && destination(event, link);
    if (!url || reduced.matches) return;
    event.preventDefault();
    const flying = next !== null;
    next = url;
    // A second click while it flies only changes where it goes.
    if (flying) {
      if (!timer) location.assign(url);
      return;
    }

    courier.hidden = false;
    courier.animate(flightFrom(link, courier), {
      duration: FLIGHT,
      easing: 'cubic-bezier(0.3, 0.1, 0.2, 1)',
      fill: 'backwards',
    });
    root.setAttribute('data-departing', '');
    document.querySelector<HTMLElement>('[popover]:popover-open')?.hidePopover();
    timer = window.setTimeout(() => {
      timer = 0;
      if (next) location.assign(next);
    }, TAKE_OFF);
  });

  // The back button can restore this page exactly as it was left.
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    clearTimeout(timer);
    timer = 0;
    next = null;
  });
}
