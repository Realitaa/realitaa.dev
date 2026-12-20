import type { LivePlane } from './plane/element';
import { VIEW_HEIGHT } from './plane/geometry';
import { readColors } from './plane/live';
import { type PlaneScene, createPlaneScene } from './plane/scene';
import { type Baggage, type Point, type Spot, Voyage, glide, swoop, tailAt } from './plane/voyage';

/** Seconds from a click until the next page is requested, and from there into its header. */
const TAKE_OFF = 0.75;
const LANDING = 1;
/** Back and forward skip the middle of the screen. */
const STRAIGHT_IN = 1.25;

/** Page transitions hand the flight to the next page under this key (see Layout.astro). */
const BAGGAGE = 'courier';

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

/** The middle of the screen. The airplane sits right of and above the middle of its box. */
function middle(): Spot {
  const width = Math.min(420, innerWidth * 0.78);
  return {
    x: innerWidth / 2 - width * 0.169,
    y: innerHeight / 2 + width * 0.094,
    unit: (width * 0.75) / VIEW_HEIGHT,
  };
}

const leftEdge = (unit: number): Point => [-3 * unit, innerHeight / 2];

/** Where a flight starts, and how large the airplane is there. */
function origin(link: HTMLAnchorElement, unit: number): { from: Point; unit: number } {
  // The header has no airplane marks, so there it comes in from the left edge of the screen.
  if (link.closest('body > header')) return { from: leftEdge(unit), unit };
  const mark = link.querySelector('svg.link-mark')?.getBoundingClientRect();
  const box = link.getBoundingClientRect();
  // Touch screens never open the mark; it would have sat at the end of the text.
  const x = mark?.width ? mark.x : mark ? box.right : box.x + box.width / 2;
  return { from: [x, box.y + box.height / 2], unit: 7 };
}

/** The airplane waiting on this page, when it is in view. */
function waitingPlane(): { plane: LivePlane; spot: Spot } | null {
  const stage = document.querySelector('[data-plane-stage]');
  const plane =
    stage?.closest<LivePlane>('live-plane') ?? stage?.querySelector<LivePlane>('live-plane');
  if (!plane) return null;
  const box = plane.getBoundingClientRect();
  if (box.bottom < 0 || box.top > innerHeight) return null;
  return {
    plane,
    spot: {
      x: box.x + box.width / 2,
      y: box.y + box.height / 2,
      unit: box.height / VIEW_HEIGHT,
    },
  };
}

/**
 * Sends the airplane ahead of every click that opens another page of this site, and lands it there.
 * Browsers without cross-document view transitions, and people who ask for less motion, get a plain
 * navigation.
 */
export function startCourier(): void {
  const courier = document.querySelector<HTMLElement>('[data-courier]');
  if (!courier || !('onpagereveal' in window)) return;
  const canvas = courier.querySelector('canvas')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  let scene: PlaneScene | null | undefined;
  let voyage: Voyage | null = null;
  let next: string | null = null;
  let requested = false;
  let request = 0;
  let last = 0;

  /** Building the scene takes a moment, so it happens before the first click needs it. */
  const prepare = () => {
    if (scene === undefined) scene = createPlaneScene(canvas, readColors(courier));
    return scene;
  };

  const draw = () => {
    if (!scene || !voyage) return;
    const { flight, centre, unit, dashTime } = voyage.frame();
    scene.stage.aim(centre[0], centre[1], unit);
    scene.draw(flight, dashTime);
    root.setAttribute('data-courier-live', '');
  };

  const fit = () => {
    if (!scene) return;
    scene.stage.colors = readColors(courier);
    const [width, height] = [courier.offsetWidth, courier.offsetHeight];
    scene.stage.resize({ width, height, centerX: 0, centerY: 0, stage: VIEW_HEIGHT });
  };

  const stop = () => {
    cancelAnimationFrame(request);
    voyage = null;
    next = null;
    requested = false;
    courier.hidden = true;
    root.removeAttribute('data-courier-live');
  };

  /** `tick` runs after every frame. */
  const run = (tick: () => void) => {
    cancelAnimationFrame(request);
    last = performance.now();
    const step = (now: number) => {
      // Clamped so a busy moment slows the airplane down instead of making it jump.
      voyage?.advance(Math.min(0.05, Math.max(0, now - last) / 1000));
      last = now;
      draw();
      request = requestAnimationFrame(step);
      tick();
    };
    request = requestAnimationFrame(step);
  };

  const release = () => {
    root.removeAttribute('data-landing');
    window.dispatchEvent(new Event('plane-arrived'));
  };

  const land = () => {
    const packed = sessionStorage.getItem(BAGGAGE);
    sessionStorage.removeItem(BAGGAGE);
    stop();
    const goal = waitingPlane();
    if (reduced.matches || !prepare() || (!goal && !packed)) {
      release();
      return;
    }
    courier.hidden = false;
    fit();
    if (packed) {
      voyage = new Voyage(JSON.parse(packed) as Baggage);
    } else {
      const { unit } = goal!.spot;
      voyage = new Voyage({ time: 0, unit, track: [leftEdge(unit)], flown: 0 });
    }
    const from = voyage.position;
    const away: Point = [innerWidth + 900, innerHeight * 0.1];
    const to = goal ? tailAt(goal.spot) : away;
    voyage.fly({
      path: packed ? glide(from, to) : swoop(from, to, innerHeight),
      unit: goal?.spot.unit ?? middle().unit,
      seconds: packed ? LANDING : STRAIGHT_IN,
      hovering: packed !== null,
      landing: goal !== null,
    });
    // Nobody is waiting for an airplane that only flies past.
    if (!goal) release();
    run(() => {
      if (!voyage?.arrived) return;
      if (goal) {
        if (!goal.plane.ready) return;
        root.removeAttribute('data-landing');
        goal.plane.take(voyage.time);
        window.dispatchEvent(new Event('plane-arrived'));
      }
      stop();
    });
  };

  document.addEventListener('click', (event) => {
    const link =
      event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href]');
    const url = link && destination(event, link);
    if (!url || reduced.matches || !prepare()) return;
    event.preventDefault();
    // A second click while it flies only changes where it goes.
    if (next !== null) {
      next = url;
      if (requested) location.assign(url);
      return;
    }
    // Clicked while the airplane was still landing here.
    if (root.hasAttribute('data-landing')) release();
    stop();
    next = url;

    const spot = middle();
    const start = origin(link, spot.unit);
    voyage = new Voyage({ time: 0, unit: start.unit, track: [start.from], flown: 0 });
    voyage.fly({
      path: swoop(start.from, tailAt(spot), innerHeight),
      unit: spot.unit,
      seconds: TAKE_OFF,
      hovering: false,
      landing: false,
    });
    courier.hidden = false;
    fit();
    root.setAttribute('data-departing', '');
    document.querySelector<HTMLElement>('[popover]:popover-open')?.hidePopover();
    run(() => {
      if (requested || !voyage?.arrived || !next) return;
      requested = true;
      location.assign(next);
    });
  });

  window.addEventListener('pageswap', () => {
    if (!voyage || !requested) return;
    // The browser photographs the page here, so the next page continues from this very frame.
    draw();
    sessionStorage.setItem(BAGGAGE, JSON.stringify(voyage.pack()));
  });

  // The back button can restore this page exactly as it was left.
  window.addEventListener('pageshow', (event) => {
    if (event.persisted && !root.hasAttribute('data-landing')) stop();
  });
  window.addEventListener('plane-landing', land);
  if (root.hasAttribute('data-landing')) land();
  if (!reduced.matches) (window.requestIdleCallback ?? setTimeout)(prepare);
}
