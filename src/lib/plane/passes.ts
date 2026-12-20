import type { Flight, TrailPoint } from './flight';
import { TAIL, multiply, orientation, rotate, rotationZ, scale } from './geometry';

/**
 * Airplanes crossing the airfield, one every few seconds. They take off low on the left and climb
 * past the tower to the right, or come down the same way. Lengths are CSS pixels, with y upwards.
 */
const PASSES = [
  { direction: 1, height: 0.8 },
  { direction: -1, height: 0.5 },
  { direction: 1, height: 0.58 },
  { direction: -1, height: 0.9 },
];
/** Seconds between one airplane leaving and the next one coming. */
const GAP = 2.2;
/** Height above the bottom edge on the left side. */
const LOW = 128;
/** Sideways room an airplane needs to be out of sight. */
const MARGIN = 110;
const TRAIL_LENGTH = 230;
/** One dash and its gap. Points sit on multiples of it, so dashes stay put in the air. */
const TRAIL_STEP = 13;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => x * x * (3 - 2 * x);

export interface Pass {
  flight: Flight;
  /** Where the airplane's tail is, from the bottom left corner. */
  x: number;
  y: number;
}

/** `unit` is the size of one world unit. Returns null while the sky is empty. */
export function passAt(time: number, width: number, height: number, unit: number): Pass | null {
  const distance = width + MARGIN * 2 + TRAIL_LENGTH;
  const speed = 130 + width * 0.06;
  const cycle = distance / speed + GAP;
  const index = Math.floor(time / cycle);
  const flown = (time - index * cycle) * speed;
  if (flown > distance) return null;

  const pass = PASSES[index % PASSES.length];
  const xAt = (along: number) => (pass.direction === 1 ? along - MARGIN : width + MARGIN - along);
  const yAt = (x: number) =>
    LOW +
    (pass.height * height - LOW) * smooth(clamp01((x / width - 0.35) / 0.65)) +
    9 * Math.sin(x / 130 + index);

  const x = xAt(flown);
  const y = yAt(x);
  const slope = Math.atan2(yAt(xAt(flown + 4)) - yAt(xAt(flown - 4)), 8 * pass.direction);

  // Seen from behind and above, like the hero, then turned until the nose follows the path.
  const wave = (period: number) => Math.sin((time / period) * Math.PI * 2);
  const view = orientation(
    pass.direction * (2.05 + 0.06 * wave(3.7)),
    0.1,
    pass.direction * 0.12 + 0.16 * wave(2.9),
    0.4,
  );
  const nose = rotate(view, [0, 0, 1]);
  const rotation = multiply(rotationZ(slope - Math.atan2(nose[1], nose[0])), view);

  const trail: TrailPoint[] = [];
  const first = Math.ceil(Math.max(0, flown - TRAIL_LENGTH) / TRAIL_STEP) * TRAIL_STEP;
  for (let along = first; along < flown; along += TRAIL_STEP) {
    const at = xAt(along);
    const behind = flown - along;
    trail.push({
      point: [(at - x) / unit, (yAt(at) - y) / unit, 0],
      opacity: 0.75 * (1 - behind / TRAIL_LENGTH) ** 0.7 * Math.min(1, behind / 16),
    });
  }
  trail.push({ point: [0, 0, 0], opacity: 0 });

  return { flight: { rotation, position: scale(rotate(rotation, TAIL), -1), trail }, x, y };
}
