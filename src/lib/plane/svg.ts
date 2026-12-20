import {
  CAMERA_DISTANCE,
  CREASE,
  LIGHT,
  type Pose,
  type Surface,
  VIEW_ASPECT,
  VIEW_HEIGHT,
  type Vec3,
  body,
  creaseLines,
  dot,
  rotate,
  surfaceNormal,
  toWorld,
  wing,
} from './geometry';
import type { TrailPoint } from './flight';

export const SVG_HEIGHT = 600;
export const SVG_WIDTH = SVG_HEIGHT * VIEW_ASPECT;

const project = ([x, y, z]: Vec3): [number, number] => {
  const k = ((CAMERA_DISTANCE / (CAMERA_DISTANCE - z)) * SVG_HEIGHT) / VIEW_HEIGHT;
  return [SVG_WIDTH / 2 + x * k, SVG_HEIGHT / 2 - y * k];
};

const pathFrom = (points: Vec3[]) =>
  `M${points
    .map((point) =>
      project(point)
        .map((n) => n.toFixed(1))
        .join(' '),
    )
    .join('L')}`;

interface Facet {
  d: string;
  /** Share of lit paper in percent; the rest is shaded paper. */
  light: number;
  depth: number;
}

/** Static drawing of the airplane: far wing, body, near wing, so nearer paper hides what is behind. */
export function drawPlane(pose: Pose, trail: TrailPoint[]) {
  const strips = 5;

  const panel = (surface: Surface, side: number, v0: number, v1: number): Facet[] =>
    Array.from({ length: strips }, (_, i) => {
      const [u0, u1] = [i / strips, (i + 1) / strips];
      const corners = [
        surface(side, u0, v0),
        surface(side, u1, v0),
        surface(side, u1, v1),
        surface(side, u0, v1),
      ].map((point) => toWorld(pose, point));
      const middle = toWorld(pose, surface(side, (u0 + u1) / 2, (v0 + v1) / 2));
      let normal = rotate(pose.rotation, surfaceNormal(surface, side, u1, (v0 + v1) / 2));
      if (normal[2] < 0) normal = [-normal[0], -normal[1], -normal[2]];
      const lambert = Math.max(0, dot(normal, LIGHT));
      const inner = surface === wing && v1 <= CREASE ? 0.9 : 1;
      return {
        d: `${pathFrom(corners)}Z`,
        light: Math.round(Math.min(1, 0.08 + 1.05 * lambert) * inner * 100),
        depth: middle[2],
      };
    });

  const tipDepth = (side: number) => toWorld(pose, wing(side, 1, 1))[2];
  const [far, near] = tipDepth(-1) < tipDepth(1) ? [-1, 1] : [1, -1];
  const wingFacets = (side: number) => [
    ...panel(wing, side, 0, CREASE),
    ...panel(wing, side, CREASE, 1),
  ];
  const lines = creaseLines();
  const parts = [
    { part: far, facets: wingFacets(far) },
    { part: 0, facets: [...panel(body, -1, 0, 1), ...panel(body, 1, 0, 1)] },
    { part: near, facets: wingFacets(near) },
  ].map(({ part, facets }) => ({
    facets: facets.toSorted((a, b) => a.depth - b.depth),
    creases: lines
      .filter((crease) => crease.part === part)
      .map(({ points, weight }) => ({
        d: pathFrom(points.map((point) => toWorld(pose, point))),
        weight,
      })),
  }));

  return { parts, trail: dashes(trail) };
}

const DASH = 6.5;

/** Cuts a trail into separate dashes, because one SVG stroke cannot fade along a curved path. */
function dashes(trail: TrailPoint[]) {
  const result: { d: string; opacity: number }[] = [];
  let points: [number, number][] = [];
  let distance = 0;
  const line = trail.map(({ point }) => project(point));
  const finish = (opacity: number) => {
    if (points.length > 1 && opacity > 0.02) {
      result.push({
        d: `M${[points[0], points[points.length >> 1], points[points.length - 1]].map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L')}`,
        opacity: Number(opacity.toFixed(2)),
      });
    }
    points = [];
  };
  for (let i = 1; i < line.length; i += 1) {
    const [from, to] = [line[i - 1], line[i]];
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    // Small steps, so a dash can start and end between two points of the trail.
    const steps = Math.max(1, Math.ceil(length / 1.5));
    for (let k = 0; k < steps; k += 1) {
      const share = k / steps;
      if ((distance + length * share) % (DASH * 2) < DASH) {
        points.push([from[0] + (to[0] - from[0]) * share, from[1] + (to[1] - from[1]) * share]);
      } else {
        finish(trail[i].opacity);
      }
    }
    distance += length;
  }
  finish(trail[trail.length - 1].opacity);
  return result;
}
