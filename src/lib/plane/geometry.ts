/**
 * The paper airplane: one folded sheet, described once.
 * The build projects it to SVG (svg.ts); the browser renders the same shape live (scene.ts).
 * Model space: nose points to +z, wings spread along x, y is up.
 */
export type Vec3 = [number, number, number];
/** Row-major 3x3 rotation. */
export type Mat3 = [number, number, number, number, number, number, number, number, number];

export interface Pose {
  rotation: Mat3;
  position: Vec3;
}

/** Where the wing's second fold sits between the body (0) and the wing tip (1). */
export const CREASE = 0.4;
/** The drawing area is 4:3 and this many world units tall at z = 0. */
export const VIEW_HEIGHT = 4;
export const VIEW_ASPECT = 4 / 3;
export const CAMERA_DISTANCE = 9;
export const LIGHT: Vec3 = normalize([-0.35, 0.85, 0.45]);

const NOSE: Vec3 = [0, 0, 1.55];
const TAIL_Z = -1.15;

export function normalize([x, y, z]: Vec3): Vec3 {
  const length = Math.hypot(x, y, z) || 1;
  return [x / length, y / length, z / length];
}

export const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const scale = (a: Vec3, k: number): Vec3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const subtract = (a: Vec3, b: Vec3): Vec3 => add(a, scale(b, -1));
export const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

export function rotate(m: Mat3, [x, y, z]: Vec3): Vec3 {
  return [
    m[0] * x + m[1] * y + m[2] * z,
    m[3] * x + m[4] * y + m[5] * z,
    m[6] * x + m[7] * y + m[8] * z,
  ];
}

export const toWorld = (pose: Pose, point: Vec3): Vec3 =>
  add(rotate(pose.rotation, point), pose.position);

/** Body edge where a wing starts. u runs from the nose (0) to the tail (1). */
const shoulder = (side: number, u: number): Vec3 => [
  side * 0.085 * u,
  0,
  NOSE[2] + (TAIL_Z - NOSE[2]) * u,
];

/** v runs from the body (0) to the wing tip (1). The outer panel lifts a little, as paper does. */
export function wing(side: number, u: number, v: number): Vec3 {
  const [x, y, z] = shoulder(side, u);
  const outer = Math.max(0, v - CREASE);
  const lift = 0.1 * v + 0.2 * outer * outer * u + 0.06 * u * u * v;
  return [x + side * 1.02 * u * v, y + lift * u, z + 0.1 * u * v];
}

/** v runs from the wing (0) down to the keel fold (1). */
export function body(side: number, u: number, v: number): Vec3 {
  const top = shoulder(side, u);
  const keel: Vec3 = [0, -0.5 * u, NOSE[2] + (TAIL_Z + 0.08 - NOSE[2]) * u];
  return add(scale(top, 1 - v), scale(keel, v));
}

export type Surface = typeof wing;

export function surfaceNormal(surface: Surface, side: number, u: number, v: number): Vec3 {
  const e = 0.01;
  const safeU = Math.max(u, 0.05);
  const du = subtract(surface(side, safeU + e, v), surface(side, safeU - e, v));
  const dv = subtract(surface(side, safeU, v + e), surface(side, safeU, v - e));
  return normalize(cross(du, dv));
}

export interface Crease {
  points: Vec3[];
  /** Scales the stroke width. */
  weight: number;
  /** The wing side (-1 or 1) the line lies on, or 0 for the body. */
  part: number;
}

/** Outline and fold lines, as polylines in model space. */
export function creaseLines(): Crease[] {
  const steps = Array.from({ length: 13 }, (_, i) => i / 12);
  const lines = [-1, 1].flatMap((side) => [
    { points: steps.map((u) => wing(side, u, 1)), weight: 1, part: side },
    { points: steps.map((v) => wing(side, 1, v)), weight: 1, part: side },
    { points: steps.map((u) => wing(side, u, 0)), weight: 0.8, part: side },
    { points: steps.map((u) => wing(side, u, CREASE)), weight: 0.5, part: side },
    { points: steps.map((v) => body(side, 1, v)), weight: 1, part: 0 },
  ]);
  return [...lines, { points: steps.map((u) => body(1, u, 1)), weight: 1, part: 0 }];
}

/** Yaw turns the nose to the viewer's right, pitch raises it, roll banks, tilt looks from above. */
export function orientation(yaw: number, pitch: number, roll: number, tilt: number): Mat3 {
  const [cy, sy] = [Math.cos(yaw), Math.sin(yaw)];
  const [cp, sp] = [Math.cos(pitch), Math.sin(pitch)];
  const [cr, sr] = [Math.cos(roll), Math.sin(roll)];
  const [ct, st] = [Math.cos(tilt), Math.sin(tilt)];
  const multiply = (a: Mat3, b: Mat3): Mat3 => {
    const cell = (row: number, column: number) =>
      a[row * 3] * b[column] + a[row * 3 + 1] * b[3 + column] + a[row * 3 + 2] * b[6 + column];
    return [
      cell(0, 0),
      cell(0, 1),
      cell(0, 2),
      cell(1, 0),
      cell(1, 1),
      cell(1, 2),
      cell(2, 0),
      cell(2, 1),
      cell(2, 2),
    ];
  };
  const yawM: Mat3 = [cy, 0, sy, 0, 1, 0, -sy, 0, cy];
  const pitchM: Mat3 = [1, 0, 0, 0, cp, sp, 0, -sp, cp];
  const rollM: Mat3 = [cr, -sr, 0, sr, cr, 0, 0, 0, 1];
  const tiltM: Mat3 = [1, 0, 0, 0, ct, -st, 0, st, ct];
  return multiply(tiltM, multiply(yawM, multiply(pitchM, rollM)));
}

/**
 * Hero flight at a given time in seconds. The sine periods share no common multiple a viewer would
 * notice, so the drift never visibly repeats. Roll leads the sideways drift, as in real flight.
 */
export function heroPose(time: number): Pose {
  const wave = (period: number, phase = 0) => Math.sin((time / period + phase) * Math.PI * 2);
  // Eases out of the static SVG pose, so switching to the live canvas does not jump.
  const base = Math.min(1, time / 3);
  return {
    rotation: orientation(
      1.82 + base * 0.07 * wave(11.3),
      0.42 + base * (0.05 * wave(6.1, 0.1) + 0.025 * wave(3.7)),
      0.5 + base * (0.1 * wave(7.9, 0.2) + 0.03 * wave(4.3)),
      0.48,
    ),
    position: [
      0.75 + base * 0.08 * wave(7.9, 0.45),
      0.5 + base * (0.1 * wave(5.3) + 0.035 * wave(3.1, 0.3)),
      0,
    ],
  };
}

/** Seen from behind, on its way out of the page. */
export const leavingPose: Pose = {
  rotation: orientation(2.3, 0.4, 0.7, 0.45),
  position: [0.95, 0.6, 0],
};

export interface TrailShape {
  end: Vec3;
  loopRadius: number;
}

export const heroTrail: TrailShape = { end: [-2.75, -1.45, -0.6], loopRadius: 0.56 };
export const leavingTrail: TrailShape = { end: [-2.6, -1.5, 0.4], loopRadius: 0 };

/** The path already flown, from the tail (first point) backwards, with one loop along the way. */
export function flightTrail(pose: Pose, shape: TrailShape, count = 140): Vec3[] {
  const start = toWorld(pose, [0, -0.12, TAIL_Z - 0.12]);
  const backwards = rotate(pose.rotation, [0, 0, -1]);
  const c1 = add(start, scale(backwards, 1.3));
  const c2: Vec3 = [shape.end[0] + 1.7, shape.end[1] + 0.1, shape.end[2]];
  return Array.from({ length: count }, (_, i) => {
    const s = i / (count - 1);
    const r = 1 - s;
    const base = add(
      add(scale(start, r * r * r), scale(c1, 3 * r * r * s)),
      add(scale(c2, 3 * r * s * s), scale(shape.end, s * s * s)),
    );
    // sin/cos over one eased turn closes the loop exactly, so the path stays smooth on both sides.
    const k = Math.min(1, Math.max(0, (s - 0.16) / 0.66));
    const angle = k * k * k * (k * (6 * k - 15) + 10) * Math.PI * 2;
    return add(base, [
      -shape.loopRadius * Math.sin(angle),
      shape.loopRadius * (1 - Math.cos(angle)),
      0,
    ]);
  });
}
