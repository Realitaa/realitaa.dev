import {
  HERO_ANGLES,
  LIGHT,
  type Mat3,
  type Vec3,
  add,
  cross,
  multiply,
  normalize,
  orientation,
  rotate,
  scale,
} from './geometry';
import { type PlaneColors, type Stage, createStage, fibreGlsl, projectionGlsl } from './gl';

/**
 * A sheet folding into a paper dart, computed from its crease pattern.
 *
 * Every crease of a dart passes through the nose, so the sheet splits into wedges around that point.
 * Angles are measured from the centre line of the flat sheet. The sheet is 2 wide and SHEET_LENGTH
 * tall, with the nose at the origin and the paper below it.
 */
const SHEET_LENGTH = 2.6;
const DEGREE = Math.PI / 180;
const CORNER_CREASE = 45;
const SIDE_CREASE = 22.5;
const WING_CREASE = 7;

/** Wedge borders: the three creases, plus where each crosses the layers already folded over. */
const BORDERS = [0, 7, 22.5, 38, 45, 52, 67.5, 83, 90];

export interface FoldState {
  /** Each fold from 0 (flat) to 1 (closed). */
  corners: number;
  sides: number;
  wings: number;
  /** 0 shows the sheet from above, 1 turns the finished airplane into its flying pose. */
  turn: number;
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => x * x * (3 - 2 * x);
const span = (x: number, from: number, to: number) => ease(clamp01((x - from) / (to - from)));

/** Spreads scroll progress over the folds, with a short rest after each one. */
export const foldStateAt = (progress: number): FoldState => ({
  corners: span(progress, 0.06, 0.28),
  sides: span(progress, 0.36, 0.56),
  wings: span(progress, 0.62, 0.84),
  turn: span(progress, 0.7, 1),
});

const direction = (degrees: number): Vec3 => [
  Math.sin(degrees * DEGREE),
  -Math.cos(degrees * DEGREE),
  0,
];

/** Where a ray from the nose leaves the sheet. */
function sheetEdge(degrees: number): Vec3 {
  const [x, y] = direction(degrees);
  const reach = Math.min(x > 1e-6 ? 1 / x : Infinity, y < -1e-6 ? SHEET_LENGTH / -y : Infinity);
  return [x * reach, y * reach, 0];
}

function rotateAbout(axis: Vec3, angle: number, point: Vec3): Vec3 {
  const along = scale(axis, axis[0] * point[0] + axis[1] * point[1] + axis[2] * point[2]);
  const across = add(point, scale(along, -1));
  return add(
    along,
    add(scale(across, Math.cos(angle)), scale(cross(axis, across), Math.sin(angle))),
  );
}

interface Wedge {
  outline: Vec3[];
  foldsCorner: boolean;
  foldsSide: boolean;
  foldsWing: boolean;
}

const bottomCorner = Math.atan(1 / SHEET_LENGTH) / DEGREE;

const wedges: Wedge[] = BORDERS.slice(1).map((to, index) => {
  const from = BORDERS[index];
  const outline: Vec3[] = [[0, 0, 0], sheetEdge(from)];
  if (from < bottomCorner && to > bottomCorner) outline.push([1, -SHEET_LENGTH, 0]);
  outline.push(sheetEdge(to));

  let middle = (from + to) / 2;
  const foldsCorner = middle > CORNER_CREASE;
  if (foldsCorner) middle = 2 * CORNER_CREASE - middle;
  const foldsSide = middle > SIDE_CREASE;
  if (foldsSide) middle = 2 * SIDE_CREASE - middle;
  return { outline, foldsCorner, foldsSide, foldsWing: middle > WING_CREASE };
});

/** Just short of flat, so stacked layers stay apart. */
const CLOSED = 178.6 * DEGREE;

function fold(point: Vec3, wedge: Wedge, side: number, state: FoldState): Vec3 {
  let p = point;
  if (wedge.foldsCorner) p = rotateAbout(direction(CORNER_CREASE), state.corners * CLOSED, p);
  if (wedge.foldsSide) p = rotateAbout(direction(SIDE_CREASE), state.sides * CLOSED, p);
  if (wedge.foldsWing) p = rotateAbout(direction(WING_CREASE), state.wings * 92 * DEGREE, p);
  p = rotateAbout(direction(0), -state.wings * 84 * DEGREE, p);
  return [p[0] * side, p[1] + SHEET_LENGTH / 2, p[2]];
}

/** From the sheet's frame (nose up, facing the viewer) to the airplane's (nose +z, top +y). */
const sheetToPlane: Mat3 = [-1, 0, 0, 0, 0, 1, 0, 1, 0];

function viewRotation(turn: number): Mat3 {
  const mix = (from: number, to: number) => from + (to - from) * turn;
  return multiply(
    orientation(
      mix(Math.PI - 0.16, HERO_ANGLES.yaw),
      mix(Math.PI / 2 - 0.34, HERO_ANGLES.pitch),
      mix(0, HERO_ANGLES.roll),
      mix(0, HERO_ANGLES.tilt),
    ),
    sheetToPlane,
  );
}

const vertexShader = `
attribute vec3 position;
attribute vec3 normal;
attribute vec2 sheet;
varying vec3 vNormal;
varying vec2 vSheet;
${projectionGlsl}
void main() {
  vNormal = normal;
  vSheet = sheet;
  gl_Position = project(position);
}`;

const fragmentShader = `
precision mediump float;
uniform vec3 light;
uniform vec3 lit;
uniform vec3 shade;
varying vec3 vNormal;
varying vec2 vSheet;
${fibreGlsl}
void main() {
  vec3 n = normalize(vNormal);
  if (n.z < 0.0) n = -n;
  // The back of the sheet is slightly darker, so each fold is easy to follow.
  float amount = 0.14 + 0.98 * max(0.0, dot(n, light));
  amount *= gl_FrontFacing ? 1.0 : 0.86;
  amount += fibre(vSheet * 75.0) * 0.07;
  gl_FragColor = vec4(mix(shade, lit, clamp(amount, 0.0, 1.0)), 1.0);
}`;

/** Closer to straight on than the hero light, so the flat sheet starts bright. */
const foldLight = normalize([LIGHT[0], LIGHT[1] * 0.75, 0.9]);

export interface FoldingScene {
  stage: Stage;
  draw(progress: number): void;
}

export function createFoldingScene(
  canvas: HTMLCanvasElement,
  colors: PlaneColors,
): FoldingScene | null {
  const stage = createStage(canvas, colors);
  const paper = stage?.program(vertexShader, fragmentShader);
  if (!stage || !paper) return null;
  const { gl } = stage;
  const buffer = gl.createBuffer();
  const light = paper.uniform('light');
  const lit = paper.uniform('lit');
  const shade = paper.uniform('shade');

  return {
    stage,
    draw(progress) {
      const state = foldStateAt(progress);
      const rotation = viewRotation(state.turn);
      const lift: Vec3 = [0, 0.12 * state.turn, 0];
      const place = (point: Vec3): Vec3 => add(scale(rotate(rotation, point), 1.18), lift);

      const vertices: number[] = [];
      for (const side of [1, -1]) {
        for (const wedge of wedges) {
          const points = wedge.outline.map((point) => place(fold(point, wedge, side, state)));
          const edge = (index: number) => add(points[index], scale(points[0], -1));
          const normal = normalize(cross(edge(1), edge(2)));
          for (let i = 1; i < points.length - 1; i += 1) {
            // Mirrored wedges wind the other way; swapping two corners keeps the front in front.
            for (const corner of side === 1 ? [0, i, i + 1] : [0, i + 1, i]) {
              const [x, y] = wedge.outline[corner];
              vertices.push(...points[corner], ...normal, x * side + 2, y + 4);
            }
          }
        }
      }

      stage.clear();
      paper.use(buffer, 8, [
        ['position', 3, 0],
        ['normal', 3, 3],
        ['sheet', 2, 6],
      ]);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.DYNAMIC_DRAW);
      gl.uniform3fv(light, foldLight);
      gl.uniform3fv(lit, stage.colors.lit);
      gl.uniform3fv(shade, stage.colors.shade);
      gl.drawArrays(gl.TRIANGLES, 0, vertices.length / 8);

      // Folds get a solid line as they close. The next fold is dashed first, as in origami diagrams.
      const creases = [
        { angle: CORNER_CREASE, done: state.corners, next: 1 - state.corners },
        { angle: SIDE_CREASE, done: state.sides, next: state.corners * (1 - state.sides) },
        { angle: WING_CREASE, done: state.wings, next: state.sides * (1 - state.wings) },
      ];
      const creaseLine = (angle: number, side: number) => {
        const wedge = wedges[BORDERS.indexOf(angle) - 1];
        const ends: Vec3[] = [[0, 0, 0], sheetEdge(angle)];
        return ends.map((point) => place(fold(point, wedge, side, state)));
      };
      for (const side of [1, -1]) {
        for (const wedge of wedges) {
          const rim = wedge.outline.slice(1);
          stage.line(
            rim.map((point) => place(fold(point, wedge, side, state))),
            0.7,
            () => 0.85,
            0.002,
          );
        }
        for (const { angle, done } of creases) {
          stage.line(creaseLine(angle, side), 0.6, () => 0.75 * done, 0.002);
        }
      }
      stage.strokeLines();
      for (const side of [1, -1]) {
        for (const { angle, next } of creases) {
          stage.line(creaseLine(angle, side), 0.8, () => 0.8 * next, 0.02);
        }
      }
      stage.strokeLines([10, 6]);
    },
  };
}
