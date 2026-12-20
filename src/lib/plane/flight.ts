import {
  CAMERA_DISTANCE,
  type Pose,
  TAIL,
  type Vec3,
  add,
  heroPose,
  multiply,
  rotate,
  rotationZ,
  scale,
  yawBy,
} from './geometry';

/**
 * The whole flight is one fixed curve through space, measured in world units from the resting place.
 * Positive distances lie behind it (the arrival), negative ones ahead (the way out).
 * The tail rides on the curve, so the trail is simply the part of the curve already flown.
 */
const FARTHEST = 34;
const AHEAD = -26;
const STEP = 0.1;

/** How far behind the tail the trail stays visible. */
const TRAIL_LENGTH = 7;

/** Seconds. A throw winds up, leaves on the right, then comes back around from the left. */
const WIND_UP = 0.32;
const AWAY = 1.5;
const RETURN_DURATION = 3.8;
export const THROW_DURATION = AWAY + RETURN_DURATION;
export const ARRIVAL_START = AWAY;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => x * x * (3 - 2 * x);

/**
 * Heading to the right of the resting direction. The arrival crosses the page at an even depth,
 * then swings away from the viewer and settles.
 */
function heading(l: number): number {
  if (l <= 0) return 0.8 * smooth(clamp01(-l / 8));
  return 1.3 * smooth(clamp01((l - 0.2) / 7.5)) - 0.55 * smooth(clamp01((l - 7.5) / 7));
}

/** Rotation at a point of the curve, relative to the resting airplane. It banks into each turn. */
function attitude(l: number) {
  const bank = 2 * (heading(l + 0.05) - heading(l - 0.05)) * 10;
  return multiply(yawBy(-heading(l)), rotationZ(-bank));
}

const rest = heroPose(0);

const curve: Vec3[] = (() => {
  const forward = (l: number) => rotate(multiply(rest.rotation, attitude(l)), [0, 0, 1]);
  const origin = add(rest.position, rotate(rest.rotation, TAIL));
  const walk = (to: number) => {
    const direction = Math.sign(to);
    const points = [origin];
    for (let i = 0; i < Math.abs(to) / STEP; i += 1) {
      const step = forward((i + 0.5) * STEP * direction);
      points.push(add(points[i], scale(step, -STEP * direction)));
    }
    return points;
  };
  return [...walk(AHEAD).slice(1).toReversed(), ...walk(FARTHEST)];
})();

function pointAt(l: number): Vec3 {
  const at = Math.min(curve.length - 1.001, Math.max(0, (l - AHEAD) / STEP));
  const i = Math.floor(at);
  return add(scale(curve[i], 1 - (at - i)), scale(curve[i + 1], at - i));
}

export interface Edges {
  left: number;
  right: number;
}

/** First distance in the given direction at which the airplane is past the edge of the canvas. */
function offScreen(direction: 1 | -1, { left, right }: Edges): number {
  const limit = direction === 1 ? FARTHEST : -AHEAD;
  for (let l = 1; l < limit; l += 0.25) {
    const [x, , z] = pointAt(l * direction);
    const seen = (x * CAMERA_DISTANCE) / (CAMERA_DISTANCE - z);
    if (direction === 1 ? seen < left - 3 : seen > right + 1.5) return l * direction;
  }
  return limit * direction;
}

/** Drift and lean belong to the hovering airplane. In the air the curve alone decides. */
const hover = (distance: number) => 1 - smooth(clamp01(Math.abs(distance) / 3.5));

export interface TrailPoint {
  point: Vec3;
  opacity: number;
}

export interface Flight extends Pose {
  /** From the far end to the tail, so dashes stay put in the air while the airplane moves on. */
  trail: TrailPoint[];
}

/**
 * The airplane at rest (`elapsed` is null) or `elapsed` seconds into a throw. Starting at
 * ARRIVAL_START plays only the arrival, which is how the page opens.
 */
export function flightAt(
  elapsed: number | null,
  time: number,
  lean: [number, number] = [0, 0],
  edges: Edges = { left: -4, right: 4 },
): Flight {
  let l = 0;
  let strength = 1;
  if (elapsed !== null) {
    if (elapsed < WIND_UP) {
      l = 0.4 * Math.sin((elapsed / WIND_UP) * (Math.PI / 2));
    } else if (elapsed < AWAY) {
      const k = (elapsed - WIND_UP) / (AWAY - WIND_UP);
      l = 0.4 + (offScreen(-1, edges) - 0.4) * k ** 1.8;
      strength = 1 - smooth(clamp01((k - 0.6) / 0.4));
    } else {
      // Quick through the air, then a long glide that loses speed.
      const progress = clamp01((elapsed - AWAY) / RETURN_DURATION);
      l = offScreen(1, edges) * (1 - progress) ** 2;
    }
  }

  const calm = hover(l);
  const now = heroPose(time, [lean[0] * calm, lean[1] * calm]);
  // Looks slightly ahead of the tail, so the middle of the airplane follows the curve too.
  const rotation = multiply(now.rotation, attitude(l - 0.7));
  const shift = add(add(now.position, rotate(now.rotation, TAIL)), scale(pointAt(0), -1));
  const onCurve = (distance: number) => add(pointAt(distance), scale(shift, hover(distance)));

  // Starts at full length to match the static SVG, then slowly draws in and returns.
  const reach = TRAIL_LENGTH * (0.88 + 0.12 * Math.cos((time / 11.9) * Math.PI * 2));
  const trail: TrailPoint[] = [];
  const end = Math.min(FARTHEST - STEP, l + TRAIL_LENGTH);
  for (let d = Math.floor(end / STEP) * STEP; d > l; d -= STEP) {
    const fade = Math.max(0, 1 - (d - l) / reach) ** 0.7;
    trail.push({
      point: onCurve(d),
      opacity: 0.75 * strength * fade * Math.min(1, (d - l) / 0.5),
    });
  }
  trail.push({ point: onCurve(l), opacity: 0 });

  return { rotation, position: add(onCurve(l), scale(rotate(rotation, TAIL), -1)), trail };
}
