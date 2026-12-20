import {
  CAMERA_DISTANCE,
  CREASE,
  LIGHT,
  type Surface,
  VIEW_ASPECT,
  VIEW_HEIGHT,
  type Vec3,
  body,
  creaseLines,
  flightTrail,
  heroPose,
  heroTrail,
  surfaceNormal,
  toWorld,
  wing,
} from './geometry';

const MAX_PIXEL_RATIO = 2;
/** The nose of the camera cone: near and far planes hug the model to keep depth precise. */
const NEAR = 4;
const FAR = 14;

const paperVertex = `
attribute vec3 position;
attribute vec3 normal;
attribute vec3 sheet;
uniform mat3 rotation;
uniform vec3 offset;
varying vec3 vNormal;
varying vec3 vSheet;
void main() {
  vec3 world = rotation * position + offset;
  vNormal = rotation * normal;
  vSheet = sheet;
  float depth = ${CAMERA_DISTANCE.toFixed(1)} - world.z;
  gl_Position = vec4(
    world.x * ${((2 * CAMERA_DISTANCE) / (VIEW_HEIGHT * VIEW_ASPECT)).toFixed(6)},
    world.y * ${((2 * CAMERA_DISTANCE) / VIEW_HEIGHT).toFixed(6)},
    (depth * ${(FAR + NEAR).toFixed(1)} - ${(2 * FAR * NEAR).toFixed(1)}) / ${(FAR - NEAR).toFixed(1)},
    depth
  );
}`;

// sheet = (u along the plane, v across it, 0 for wing / 1 for body)
const paperFragment = `
precision mediump float;
uniform vec3 light;
uniform vec3 lit;
uniform vec3 shade;
varying vec3 vNormal;
varying vec3 vSheet;
float hash(vec2 p) {
  p = fract(p * vec2(0.1031, 0.1030));
  p += dot(p, p.yx + 33.33);
  return fract((p.x + p.y) * p.x);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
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
  float fibre = noise(sheet * vec2(0.35, 1.3)) * 0.6 + noise(sheet * 2.1) * 0.4;
  amount += (fibre - 0.5) * 0.07;
  gl_FragColor = vec4(mix(shade, lit, clamp(amount, 0.0, 1.0)), 1.0);
}`;

const lineVertex = `
attribute vec4 clip;
attribute vec4 stroke;
varying vec4 vStroke;
void main() {
  vStroke = stroke;
  gl_Position = clip;
}`;

// stroke = (signed offset from the centre in px, half width in px, distance along the line, opacity)
const lineFragment = `
precision highp float;
uniform vec3 ink;
uniform vec2 dash;
uniform float shift;
varying vec4 vStroke;
void main() {
  float cover = clamp(vStroke.y - abs(vStroke.x) + 0.5, 0.0, 1.0);
  if (dash.x > 0.0) {
    float at = mod(vStroke.z - shift, dash.x);
    float centre = abs(at - dash.y * 0.5);
    cover *= clamp(dash.y * 0.5 - centre + 0.5, 0.0, 1.0);
  }
  float alpha = cover * vStroke.w;
  gl_FragColor = vec4(ink * alpha, alpha);
}`;

function createProgram(gl: WebGLRenderingContext, vertex: string, fragment: string) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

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

export interface PlaneColors {
  lit: Vec3;
  shade: Vec3;
  ink: Vec3;
}

export interface PlaneScene {
  draw(time: number): void;
  setColors(colors: PlaneColors): void;
  resize(width: number, height: number, pixelRatio: number): void;
}

/** Returns null when WebGL is missing or the shaders do not build. The caller keeps the SVG. */
export function createPlaneScene(
  canvas: HTMLCanvasElement,
  initialColors: PlaneColors,
): PlaneScene | null {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
    powerPreference: 'low-power',
  });
  if (!gl) return null;

  const paper = createProgram(gl, paperVertex, paperFragment);
  const line = createProgram(gl, lineVertex, lineFragment);
  if (!paper || !line) return null;

  const uniform = (program: WebGLProgram, name: string) => gl.getUniformLocation(program, name);
  const paperUniforms = {
    rotation: uniform(paper, 'rotation'),
    offset: uniform(paper, 'offset'),
    light: uniform(paper, 'light'),
    lit: uniform(paper, 'lit'),
    shade: uniform(paper, 'shade'),
  };
  const lineUniforms = {
    ink: uniform(line, 'ink'),
    dash: uniform(line, 'dash'),
    shift: uniform(line, 'shift'),
  };

  const mesh = buildMesh();
  const meshBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, meshBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.STATIC_DRAW);
  const lineBuffer = gl.createBuffer();
  const creases = creaseLines();

  let colors = initialColors;
  let ratio = 1;

  const bind = (
    program: WebGLProgram,
    buffer: WebGLBuffer,
    stride: number,
    attributes: [name: string, size: number, offset: number][],
  ) => {
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    for (const [name, size, offset] of attributes) {
      const location = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, stride * 4, offset * 4);
    }
  };

  /** Turns a world-space polyline into screen-facing quads with a constant pixel width. */
  const pushRibbon = (
    out: number[],
    points: Vec3[],
    halfWidth: number,
    opacity: (progress: number) => number,
    towardsViewer: number,
  ) => {
    const projected = points.map(([x, y, z]) => {
      const depth = CAMERA_DISTANCE - z;
      const k = CAMERA_DISTANCE / depth;
      return {
        x: (x * k * canvas.height) / VIEW_HEIGHT,
        y: (y * k * canvas.height) / VIEW_HEIGHT,
        z: (FAR + NEAR) / (FAR - NEAR) - (2 * FAR * NEAR) / ((FAR - NEAR) * depth) - towardsViewer,
      };
    });
    const last = projected.length - 1;
    const reach = halfWidth + 1;
    let distance = 0;
    const rails = projected.map((point, i) => {
      const before = projected[Math.max(0, i - 1)];
      const after = projected[Math.min(last, i + 1)];
      const length = Math.hypot(after.x - before.x, after.y - before.y) || 1;
      const nx = -(after.y - before.y) / length;
      const ny = (after.x - before.x) / length;
      distance += Math.hypot(point.x - before.x, point.y - before.y);
      const alpha = opacity(i / last);
      return [reach, -reach].map((side) => [
        ((point.x + nx * side) * 2) / canvas.width,
        ((point.y + ny * side) * 2) / canvas.height,
        point.z,
        1,
        side,
        halfWidth,
        distance,
        alpha,
      ]);
    });
    for (let i = 0; i < last; i += 1) {
      const [a, b] = rails[i];
      const [c, d] = rails[i + 1];
      out.push(...a, ...b, ...c, ...b, ...d, ...c);
    }
  };

  const drawLines = (vertices: number[], dash: [number, number], shift: number) => {
    bind(line, lineBuffer, 8, [
      ['clip', 4, 0],
      ['stroke', 4, 4],
    ]);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.DYNAMIC_DRAW);
    gl.uniform3fv(lineUniforms.ink, colors.ink);
    gl.uniform2fv(lineUniforms.dash, dash);
    gl.uniform1f(lineUniforms.shift, shift);
    gl.drawArrays(gl.TRIANGLES, 0, vertices.length / 8);
  };

  return {
    setColors(next) {
      colors = next;
    },

    resize(width, height, pixelRatio) {
      ratio = Math.min(pixelRatio, MAX_PIXEL_RATIO);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },

    draw(time) {
      const pose = heroPose(time);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);

      gl.disable(gl.BLEND);
      bind(paper, meshBuffer, 9, [
        ['position', 3, 0],
        ['normal', 3, 3],
        ['sheet', 3, 6],
      ]);
      const r = pose.rotation;
      gl.uniformMatrix3fv(paperUniforms.rotation, false, [
        r[0],
        r[3],
        r[6],
        r[1],
        r[4],
        r[7],
        r[2],
        r[5],
        r[8],
      ]);
      gl.uniform3fv(paperUniforms.offset, pose.position);
      gl.uniform3fv(paperUniforms.light, LIGHT);
      gl.uniform3fv(paperUniforms.lit, colors.lit);
      gl.uniform3fv(paperUniforms.shade, colors.shade);
      gl.drawArrays(gl.TRIANGLES, 0, mesh.length / 9);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);

      const folds: number[] = [];
      for (const { points, weight } of creases) {
        pushRibbon(
          folds,
          points.map((point) => toWorld(pose, point)),
          0.7 * ratio * weight,
          () => 0.35 + 0.55 * weight,
          0.003,
        );
      }
      drawLines(folds, [0, 0], 0);

      // Starts at full length to match the static SVG, then slowly fades back and returns.
      const reach = 0.78 + 0.26 * Math.cos((time / 11.9) * Math.PI * 2);
      const trail: number[] = [];
      pushRibbon(
        trail,
        flightTrail(pose, heroTrail),
        0.9 * ratio,
        (s) => 0.75 * Math.min(1, s * 14) * Math.max(0, 1 - s / reach) ** 0.7,
        0,
      );
      drawLines(trail, [13 * ratio, 6.5 * ratio], time * 16 * ratio);
      gl.depthMask(true);
    },
  };
}
