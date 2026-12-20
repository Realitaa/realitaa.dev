import { type Flight, flightAt } from './flight';
import {
  CAMERA_DISTANCE,
  HERO_ANGLES,
  type Mat3,
  TAIL,
  type Vec3,
  add,
  multiply,
  pitchBy,
  rotate,
  rotationZ,
  scale,
  yawBy,
} from './geometry';

/**
 * The airplane between two pages. It follows a curve on the screen, and its trail is the part of
 * that curve it has flown, so it bends the way the airplane went. At the end of every leg it flies
 * exactly like a resting airplane, which is what lets the one in a page header take over.
 * Points are CSS pixels, with y downwards.
 */
export type Point = [number, number];

/** A resting place: the middle of its drawing box, and the size of one world unit there. */
export interface Spot {
  x: number;
  y: number;
  unit: number;
}

/** Distance between two points of a track. */
const GAP = 4;
/** One dash and its gap, as in scene.ts. */
const DASH = 13;
/** How much of the track the trail can reach back to. */
const KEPT = 1300;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => x * x * (3 - 2 * x);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** How freely it can turn over a distance in pixels, from 0 to 1. */
const agility = (distance: number) => smooth(clamp01((distance - 200) / 350));
const round = (x: number) => Math.round(x * 10) / 10;
/** The same angle, between -180 and 180 degrees. */
const wrap = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));

const project = ([x, y, z]: Vec3): Point => {
  const k = CAMERA_DISTANCE / (CAMERA_DISTANCE - z);
  return [x * k, -y * k];
};

const restTrail = flightAt(null, 0).trail;
const restTail = restTrail[restTrail.length - 1].point;
const [tailX, tailY] = project(restTail);
/** Where a resting airplane is heading on the screen, in radians with y upwards. */
const REST_ANGLE = (() => {
  const [x, y] = project(restTrail[restTrail.length - 9].point);
  return Math.atan2(y - tailY, tailX - x);
})();
const REST_DIRECTION: Point = [Math.cos(REST_ANGLE), -Math.sin(REST_ANGLE)];

export const tailAt = ({ x, y, unit }: Spot): Point => [x + tailX * unit, y + tailY * unit];

/** Yaw that shows a heading on the screen, seen from above at the hero's tilt. */
const yawOf = (angle: number) =>
  Math.atan2(Math.cos(angle), -Math.sin(angle) / Math.sin(HERO_ANGLES.tilt));

const noseAngle = (rotation: Mat3) => {
  const [x, y] = rotate(rotation, [0, 0, 1]);
  return Math.atan2(y, x);
};

/** Evenly spaced points along a cubic curve, without its first point. */
function sample(from: Point, c1: Point, c2: Point, to: Point): Point[] {
  const at = (t: number): Point => {
    const r = 1 - t;
    const [a, b, c, d] = [r * r * r, 3 * r * r * t, 3 * r * t * t, t * t * t];
    return [
      a * from[0] + b * c1[0] + c * c2[0] + d * to[0],
      a * from[1] + b * c1[1] + c * c2[1] + d * to[1],
    ];
  };
  const points: Point[] = [];
  let last = from;
  for (let i = 1; i <= 1500; i += 1) {
    const point = at(i / 1500);
    if (Math.hypot(point[0] - last[0], point[1] - last[1]) < GAP) continue;
    points.push(point);
    last = point;
  }
  return points;
}

/** From a link or the left edge: down first, then up into the resting direction. */
export function swoop(from: Point, to: Point, height: number): Point[] {
  const distance = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const reach = Math.max(170, distance * 0.45);
  return sample(
    from,
    [from[0] + Math.max(0, to[0] - from[0]) * 0.3, Math.min(height, from[1] + height * 0.34)],
    [to[0] - REST_DIRECTION[0] * reach, to[1] - REST_DIRECTION[1] * reach],
    to,
  );
}

/** From one resting place to the next: it climbs on, levels out, and climbs into its place. */
export function glide(from: Point, to: Point): Point[] {
  const distance = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const [x, y] = REST_DIRECTION;
  // A short hop leaves no room for a wide swing, only for a tumble.
  const swing = agility(distance);
  const out = distance * mix(0.15, 0.4, swing);
  const into = distance * mix(0.25, 0.75, swing);
  return sample(
    from,
    [from[0] + x * out, from[1] + y * out],
    [to[0] - x * into, to[1] - y * into],
    to,
  );
}

/** What the next page needs to continue the flight. */
export interface Baggage {
  time: number;
  unit: number;
  track: Point[];
  flown: number;
}

export interface Leg {
  path: Point[];
  /** Size of one world unit at the end. */
  unit: number;
  seconds: number;
  /** Starts from a hover, so it picks up speed first. */
  hovering: boolean;
  /** Ends in a page: the trail settles into the one of the airplane waiting there. */
  landing: boolean;
}

export class Voyage {
  time: number;
  #track: Point[];
  #unit: number;
  /** Dash distance flown before this leg. */
  #flown: number;
  #leg: Leg | null = null;
  /** Track points before this leg. */
  #before = 0;
  #elapsed = 0;

  constructor({ time, unit, track, flown }: Baggage) {
    this.time = time;
    this.#unit = unit;
    this.#track = track;
    this.#flown = flown;
  }

  get position(): Point {
    return this.#track[this.#track.length - 1];
  }

  get arrived(): boolean {
    return this.#leg === null || this.#elapsed >= this.#leg.seconds;
  }

  fly(leg: Leg): void {
    this.#before = this.#track.length - 1;
    this.#track = [...this.#track, ...leg.path];
    this.#leg = leg;
    this.#elapsed = 0;
  }

  advance(seconds: number): void {
    this.time += seconds;
    this.#elapsed += seconds;
  }

  pack(): Baggage {
    return {
      time: this.time,
      unit: this.#leg?.unit ?? this.#unit,
      track: this.#track.slice(-KEPT / GAP).map(([x, y]) => [round(x), round(y)]),
      flown: this.#dashes(1),
    };
  }

  /** Rounded per leg to whole dashes, so the resting airplane continues the same pattern. */
  #dashes(progress: number): number {
    const length = (this.#track.length - 1 - this.#before) * GAP;
    return this.#flown + Math.round(length / DASH) * DASH * progress;
  }

  #pointAt(index: number): Point {
    const at = Math.min(this.#track.length - 1, Math.max(0, index));
    const i = Math.min(this.#track.length - 2, Math.floor(at));
    const [a, b] = [this.#track[i], this.#track[i + 1]];
    return [mix(a[0], b[0], at - i), mix(a[1], b[1], at - i)];
  }

  /** Heading at a point, taken over `span` points to both sides. */
  #angleAt(index: number, span: number): number {
    const [a, b] = [this.#pointAt(index - span), this.#pointAt(index + span)];
    return Math.atan2(a[1] - b[1], b[0] - a[0]);
  }

  /** The airplane now, in a drawing box around `centre`, and the time that sets its dashes. */
  frame(): { flight: Flight; centre: Point; unit: number; dashTime: number } {
    const leg = this.#leg;
    const k = leg ? clamp01(this.#elapsed / leg.seconds) : 1;
    const progress = leg?.hovering ? smooth(k) : 1 - (1 - k) ** 2.2;
    const index = mix(this.#before, this.#track.length - 1, progress);
    const unit = leg ? mix(this.#unit, leg.unit, progress) : this.#unit;
    if (leg && k === 1) this.#unit = leg.unit;

    const tail = this.#pointAt(index);
    const centre: Point = [tail[0] - tailX * unit, tail[1] - tailY * unit];
    const rest = flightAt(null, this.time);

    // In the air it heads along the curve and banks into turns; near a rest it only hovers.
    const strength =
      mix(0.3, 1, agility((leg?.path.length ?? 0) * GAP)) *
      (1 - smooth(clamp01((k - 0.75) / 0.25))) *
      (leg?.hovering ? smooth(clamp01(k / 0.2)) : 1);
    const span = Math.max(5, (0.3 * unit) / GAP);
    const angle = this.#angleAt(index, span);
    const turn = 0.85 * wrap(yawOf(angle) - yawOf(REST_ANGLE));
    const [behindIt, ahead] = [-2, 2].map((side) =>
      yawOf(this.#angleAt(index + side * span, span)),
    );
    const bank = Math.max(-0.4, Math.min(0.4, 0.5 * wrap(ahead - behindIt)));
    const { tilt } = HERO_ANGLES;
    const yaw = multiply(pitchBy(-tilt), multiply(yawBy(turn * strength), pitchBy(tilt)));
    const turned = multiply(multiply(yaw, rest.rotation), rotationZ(-bank * strength));
    // Whatever the perspective leaves over between the nose and the curve.
    const offset = wrap(angle - REST_ANGLE - (noseAngle(turned) - noseAngle(rest.rotation)));
    const rotation = multiply(rotationZ(offset * strength), turned);

    const restPoints = rest.trail;
    const end = restPoints[restPoints.length - 1].point;
    const drift = add(end, scale(restTail, -1));
    const settled = leg?.landing ? smooth(clamp01((k - 0.3) / 0.7)) : 0;
    const trail = restPoints.map(({ point, opacity }, i, all) => {
      // Distance from the tail along the resting trail, in world units.
      const behind = (all.length - 1 - i) * 0.1;
      const at = index - (behind * unit) / GAP;
      const [x, y] = this.#pointAt(at);
      const depth = (CAMERA_DISTANCE - restTail[2]) / CAMERA_DISTANCE;
      const near = 1 - smooth(clamp01(behind / 3.5));
      const flown = add(
        [((x - centre[0]) / unit) * depth, (-(y - centre[1]) / unit) * depth, restTail[2]],
        scale(drift, near),
      );
      const shown = at < 0 ? settled : 1;
      return {
        point: add(scale(flown, 1 - settled), scale(point, settled)),
        opacity: opacity * shown,
      };
    });

    return {
      flight: { rotation, position: add(end, scale(rotate(rotation, TAIL), -1)), trail },
      centre,
      unit,
      dashTime: this.time + this.#dashes(progress) / 16,
    };
  }
}
