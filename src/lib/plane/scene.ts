import {
  CREASE,
  LIGHT,
  type Mat3,
  type Surface,
  body,
  creaseLines,
  surfaceNormal,
  toWorld,
  wing,
} from './geometry';
import type { Flight } from './flight';
import { type PlaneColors, type Stage, createStage, fibreGlsl, projectionGlsl } from './gl';

const paperVertex = `
attribute vec3 position;
attribute vec3 normal;
attribute vec3 sheet;
uniform mat3 rotation;
uniform vec3 offset;
varying vec3 vNormal;
varying vec3 vSheet;
${projectionGlsl}
void main() {
  vNormal = rotation * normal;
  vSheet = sheet;
  gl_Position = project(rotation * position + offset);
}`;

// sheet = (u along the plane, v across it, 0 for wing / 1 for body)
const paperFragment = `
precision mediump float;
uniform vec3 light;
uniform vec3 lit;
uniform vec3 shade;
varying vec3 vNormal;
varying vec3 vSheet;
${fibreGlsl}
void main() {
  vec3 n = normalize(vNormal);
  bool under = n.z < 0.0;
  if (under) n = -n;
  float amount = 0.08 + 1.05 * max(0.0, dot(n, light));
  // Paper lets some light through, so undersides never go flat.
  if (under) amount = amount * 0.85 + 0.08;
  float u = vSheet.x;
  float v = vSheet.y;
  if (vSheet.z < 0.5) {
    // Double layer between the body and the second fold, with a soft shadow beside the fold.
    float innerPanel = 1.0 - smoothstep(${CREASE.toFixed(2)} - 0.006, ${CREASE.toFixed(2)} + 0.006, v);
    amount *= 1.0 - 0.1 * innerPanel;
    amount *= 1.0 - 0.12 * (1.0 - innerPanel) * exp(-(v - ${CREASE.toFixed(2)}) * 22.0);
    amount *= 1.0 - 0.16 * exp(-v * 14.0);
  } else {
    amount *= 1.0 - 0.22 * exp(-v * 5.0);
  }
  vec2 sheet = vec2(u * v * 130.0, u * 190.0);
  amount += fibre(sheet) * 0.07;
  gl_FragColor = vec4(mix(shade, lit, clamp(amount, 0.0, 1.0)), 1.0);
}`;

/** Interleaved position, normal, sheet coordinates for the four surfaces of the folded paper. */
function buildMesh(): Float32Array {
  const data: number[] = [];
  const addSurface = (surface: Surface, side: number, kind: number, columns: number) => {
    const rows = 14;
    const corner = (u: number, v: number) =>
      data.push(...surface(side, u, v), ...surfaceNormal(surface, side, u, v), u, v, kind);
    for (let i = 0; i < rows; i += 1) {
      for (let j = 0; j < columns; j += 1) {
        const [u0, u1] = [i / rows, (i + 1) / rows];
        const [v0, v1] = [j / columns, (j + 1) / columns];
        corner(u0, v0);
        corner(u1, v0);
        corner(u1, v1);
        corner(u0, v0);
        corner(u1, v1);
        corner(u0, v1);
      }
    }
  };
  for (const side of [-1, 1]) {
    addSurface(wing, side, 0, 10);
    addSurface(body, side, 1, 4);
  }
  return new Float32Array(data);
}

/** WebGL wants columns first. */
const columns = (r: Mat3) => [r[0], r[3], r[6], r[1], r[4], r[7], r[2], r[5], r[8]];

export interface PlaneScene {
  stage: Stage;
  draw(flight: Flight, time: number): void;
}

export function createPlaneScene(
  canvas: HTMLCanvasElement,
  colors: PlaneColors,
): PlaneScene | null {
  const stage = createStage(canvas, colors);
  const paper = stage?.program(paperVertex, paperFragment);
  if (!stage || !paper) return null;
  const { gl } = stage;

  const rotation = paper.uniform('rotation');
  const offset = paper.uniform('offset');
  const light = paper.uniform('light');
  const lit = paper.uniform('lit');
  const shade = paper.uniform('shade');

  const mesh = buildMesh();
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.STATIC_DRAW);
  const creases = creaseLines();

  return {
    stage,
    draw(pose, time) {
      stage.clear();

      paper.use(buffer, 9, [
        ['position', 3, 0],
        ['normal', 3, 3],
        ['sheet', 3, 6],
      ]);
      gl.uniformMatrix3fv(rotation, false, columns(pose.rotation));
      gl.uniform3fv(offset, pose.position);
      gl.uniform3fv(light, LIGHT);
      gl.uniform3fv(lit, stage.colors.lit);
      gl.uniform3fv(shade, stage.colors.shade);
      gl.drawArrays(gl.TRIANGLES, 0, mesh.length / 9);

      for (const { points, weight } of creases) {
        const world = points.map((point) => toWorld(pose, point));
        stage.line(world, 0.7 * weight * stage.fineness, () => 0.35 + 0.55 * weight, 0.003);
      }
      stage.strokeLines();

      const { trail } = pose;
      stage.line(
        trail.map(({ point }) => point),
        0.9 * stage.fineness,
        (s) => trail[Math.round(s * (trail.length - 1))].opacity,
      );
      stage.strokeLines([13 * stage.fineness, 6.5 * stage.fineness], -time * 16 * stage.fineness);
    },
  };
}
