import { VIEW_HEIGHT } from './geometry';
import { onThemeChange, readColors } from './live';
import type { PlaneScene } from './scene';

type Flight = typeof import('./flight');

/** Moves the airplane from its resting place in the hero to the middle of its box. */
const CENTRE = [-0.85, -0.52];

/**
 * The live airplane. It draws on the canvas of the nearest [data-plane-band] and replaces the still
 * drawing inside it. With `data-hover` it only hovers in the middle of its box: no arrival, no
 * trail, and nothing to throw. With `data-rest` it only skips the arrival. With `data-passes` it crosses the whole band every few seconds; its
 * box then only sets the size.
 */
export class LivePlane extends HTMLElement {
  #scene: PlaneScene | null = null;
  #flight!: Flight;
  #passes: typeof import('./passes') | null = null;
  #size = { width: 0, height: 0, unit: 1 };
  #cleanup = new AbortController();
  #observers: { disconnect(): void }[] = [];
  #frame = 0;
  #last = 0;
  #time = 0;
  /** Seconds into the current throw, or null at rest. */
  #throwing: number | null = null;
  #pointer: [number, number] = [0, 0];
  #lean: [number, number] = [0, 0];
  #onScreen = false;
  #loading = false;
  #failed = false;
  /** Another airplane is about to land here, so this one stays out of sight. */
  #held = false;
  #reduced = matchMedia('(prefers-reduced-motion: reduce)');

  #find<T extends HTMLElement>(selector: string): T {
    return (this.querySelector<T>(selector) ?? this.#band.querySelector<T>(selector))!;
  }

  get #hovers() {
    return this.hasAttribute('data-hover');
  }

  get #band() {
    return this.closest<HTMLElement>('[data-plane-band]')!;
  }

  connectedCallback() {
    const { signal } = this.#cleanup;
    const visibility = new IntersectionObserver(([entry]) => {
      this.#onScreen = entry.isIntersecting;
      this.#update();
    });
    visibility.observe(this.#band);
    this.#observers.push(visibility);
    document.addEventListener('visibilitychange', () => this.#update(), { signal });
    this.#reduced.addEventListener('change', () => this.#update(), { signal });

    this.querySelector('[data-plane-throw]')?.addEventListener(
      'click',
      () => {
        this.#throwing ??= 0;
        this.#update();
      },
      { signal },
    );

    this.#band.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType !== 'mouse') return;
        const box = this.#band.getBoundingClientRect();
        this.#pointer = [
          ((event.clientX - box.left) / box.width) * 2 - 1,
          1 - ((event.clientY - box.top) / box.height) * 2,
        ];
      },
      { signal, passive: true },
    );
    this.#band.addEventListener('pointerleave', () => (this.#pointer = [0, 0]), { signal });

    if (this.querySelector('[data-plane-stage]') ?? this.closest('[data-plane-stage]')) {
      const hold = () => {
        this.#held = true;
        this.#throwing = null;
        this.#find('[data-plane-canvas]').classList.add('invisible');
        this.#update();
      };
      if (document.documentElement.hasAttribute('data-landing')) hold();
      window.addEventListener('plane-landing', hold, { signal });
      window.addEventListener(
        'plane-arrived',
        () => {
          if (this.#held) this.take(this.#time);
        },
        { signal },
      );
    }

    // The browser photographs the page for the transition, so the canvas needs a fresh frame.
    window.addEventListener('pageswap', () => this.#draw(), { signal });
    window.addEventListener('pageshow', () => this.#update(), { signal });
  }

  disconnectedCallback() {
    this.#cleanup.abort();
    for (const observer of this.#observers) observer.disconnect();
    cancelAnimationFrame(this.#frame);
  }

  /** Whether it can take over from the airplane that lands in it (courier.ts). */
  get ready() {
    return this.#scene !== null || this.#failed || this.#reduced.matches;
  }

  /** Goes on where the landed airplane stopped. Time sets the pose and the trail. */
  take(time: number) {
    this.#held = false;
    this.#time = time;
    this.#lean = [0, 0];
    this.#update();
    this.#draw();
  }

  #showStill(still: boolean) {
    this.toggleAttribute('data-settled', true);
    this.#find('[data-plane-canvas]').classList.toggle('invisible', still);
    this.#find('[data-plane-still]').classList.toggle('invisible', !still);
  }

  async #start() {
    this.#loading = true;
    const [{ createPlaneScene }, flight, passes] = await Promise.all([
      import('./scene'),
      import('./flight'),
      this.hasAttribute('data-passes') ? import('./passes') : null,
    ]);
    this.#passes = passes;
    const canvas = this.#find<HTMLCanvasElement>('[data-plane-canvas]');
    const scene = createPlaneScene(canvas, readColors(this));
    this.#loading = false;
    this.#flight = flight;
    if (!scene) {
      this.#failed = true;
      this.#update();
      return;
    }
    this.#scene = scene;
    const arrives = !this.#hovers && !this.hasAttribute('data-rest');
    if (arrives && !document.documentElement.hasAttribute('data-transitioned')) {
      this.#throwing = flight.ARRIVAL_START;
    }

    const { signal } = this.#cleanup;
    const size = new ResizeObserver(() => {
      // The canvas, not the band: it may reach further than the band does.
      const area = canvas.getBoundingClientRect();
      const box = this.getBoundingClientRect();
      // Undoes a running transform, or an airplane that starts out tiny would stay blurred.
      const full = canvas.offsetWidth / (area.width || 1);
      const [width, height, stage] = [area.width * full, area.height * full, box.height * full];
      this.#size = { width, height, unit: stage / VIEW_HEIGHT };
      scene.stage.resize({
        width,
        height,
        centerX: (box.left - area.left + box.width / 2) * full,
        centerY: (box.top - area.top + box.height / 2) * full,
        stage,
      });
      this.#draw();
    });
    size.observe(canvas);
    size.observe(this);
    this.#observers.push(size);

    onThemeChange(() => {
      scene.stage.colors = readColors(this);
      this.#draw();
    }, signal);

    canvas.addEventListener(
      'webglcontextlost',
      () => {
        this.#failed = true;
        this.#scene = null;
        this.#update();
      },
      { signal },
    );
    this.#update();
  }

  #update() {
    const allowed = !this.#reduced.matches && !this.#failed;
    const live = allowed && this.#scene !== null;
    // Until the scene is ready the stylesheet decides whether the still drawing shows.
    if (!this.#held && (live || !allowed)) this.#showStill(!live);
    const controls = this.querySelector<HTMLElement>('[data-plane-controls]');
    if (controls) controls.hidden = !live;

    if (allowed && this.#onScreen && !this.#scene && !this.#loading) void this.#start();

    cancelAnimationFrame(this.#frame);
    if (this.#held) return;
    if (live && this.#onScreen && !document.hidden) {
      this.#last = performance.now();
      this.#frame = requestAnimationFrame(this.#tick);
    }
  }

  #draw() {
    const scene = this.#scene;
    if (!scene) return;
    if (this.#passes) {
      const { width, height } = this.#size;
      const pass = this.#passes.passAt(this.#time, width, height, this.#size.unit);
      if (pass) {
        scene.stage.aim(pass.x, height - pass.y);
        scene.draw(pass.flight, this.#time);
      } else {
        scene.stage.clear();
      }
      return;
    }
    const { edges } = scene.stage;
    const flight = this.#flight.flightAt(this.#throwing, this.#time, this.#lean, edges);
    if (this.#hovers) {
      const [x, y, z] = flight.position;
      flight.position = [x + CENTRE[0], y + CENTRE[1], z];
      flight.trail = [];
    }
    scene.draw(flight, this.#time);
  }

  #tick = (now: number) => {
    // Clamped so a throttled tab resumes where it stopped instead of jumping ahead.
    const step = Math.min(0.05, Math.max(0, now - this.#last) / 1000);
    this.#last = now;
    this.#time += step;
    if (this.#throwing !== null) {
      this.#throwing += step;
      if (this.#throwing >= this.#flight.THROW_DURATION) this.#throwing = null;
    }
    const ease = 1 - Math.exp(-step * 3.5);
    this.#lean = [
      this.#lean[0] + (this.#pointer[0] - this.#lean[0]) * ease,
      this.#lean[1] + (this.#pointer[1] - this.#lean[1]) * ease,
    ];
    this.#draw();
    this.#frame = requestAnimationFrame(this.#tick);
  };
}

/** Safe to call from every component that uses the element. */
export function defineLivePlane(): void {
  if (!customElements.get('live-plane')) customElements.define('live-plane', LivePlane);
}
