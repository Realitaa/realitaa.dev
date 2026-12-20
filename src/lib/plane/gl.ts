import { CAMERA_DISTANCE, VIEW_HEIGHT, type Vec3 } from './geometry';

const MAX_PIXEL_RATIO = 2;
/** Near and far planes hug the model to keep depth precise. */
const NEAR = 3;
const FAR = 16;

/** Include in a vertex shader, then call project(world). `view` is scale x/y and offset x/y. */
export const projectionGlsl = `
uniform vec4 view;
vec4 project(vec3 world) {
  float depth = ${CAMERA_DISTANCE.toFixed(1)} - world.z;
  return vec4(
    world.x * view.x + view.z * depth,
    world.y * view.y + view.w * depth,
    (depth * ${(FAR + NEAR).toFixed(1)} - ${(2 * FAR * NEAR).toFixed(1)}) / ${(FAR - NEAR).toFixed(1)},
    depth
  );
}`;

/** Paper grain for a fragment shader. The result is centred on zero. */
export const fibreGlsl = `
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
float fibre(vec2 p) {
  return noise(p * vec2(0.35, 1.3)) * 0.6 + noise(p * 2.1) * 0.4 - 0.5;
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

export interface PlaneColors {
  lit: Vec3;
  shade: Vec3;
  ink: Vec3;
}

/** Where the 4-unit-tall drawing area sits inside the canvas, in CSS pixels. */
export interface Frame {
  width: number;
  height: number;
  centerX: number;
  centerY: number;
  /** Height of the drawing area. Everything else of the canvas is bleed. */
  stage: number;
}

export interface Stage {
  gl: WebGLRenderingContext;
  colors: PlaneColors;
  /** Device pixels per CSS pixel. */
  ratio: number;
  /** Line width and dash factor: small airplanes get finer lines, as in their still drawing. */
  fineness: number;
  /** World units from the drawing centre to the left and right canvas edges, at z = 0. */
  edges: { left: number; right: number };
  resize(frame: Frame): void;
  /** Moves the drawing centre and sets the size of a world unit, in CSS pixels. The camera follows, so the view does not skew. */
  aim(x: number, y: number, unitSize?: number): void;
  clear(): void;
  program(vertex: string, fragment: string): PaperProgram | null;
  /** Queues a polyline. Opacity receives progress from 0 to 1 along it. */
  line(
    points: Vec3[],
    halfWidth: number,
    opacity: (progress: number) => number,
    lift?: number,
  ): void;
  /** Draws the queued polylines. Dash is period and length in CSS pixels; omit it for solid lines. */
  strokeLines(dash?: [number, number], shift?: number): void;
}

export interface PaperProgram {
  use(buffer: WebGLBuffer | null, stride: number, attributes: [string, number, number][]): void;
  uniform(name: string): WebGLUniformLocation | null;
}

/** Returns null when WebGL is missing or a shader does not build. The caller keeps its SVG. */
export function createStage(canvas: HTMLCanvasElement, colors: PlaneColors): Stage | null {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
    powerPreference: 'low-power',
  });
  if (!gl) return null;

  let unit = 1;
  let centre = { x: 0, y: 0 };
  let queue: number[] = [];

  const program: Stage['program'] = (vertex, fragment) => {
    const handle = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(handle, shader);
    }
    gl.linkProgram(handle);
    if (!gl.getProgramParameter(handle, gl.LINK_STATUS)) return null;
    const uniform = (name: string) => gl.getUniformLocation(handle, name);
    const view = uniform('view');
    return {
      uniform,
      use(buffer, stride, attributes) {
        gl.useProgram(handle);
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        for (const [name, size, offset] of attributes) {
          const location = gl.getAttribLocation(handle, name);
          gl.enableVertexAttribArray(location);
          gl.vertexAttribPointer(location, size, gl.FLOAT, false, stride * 4, offset * 4);
        }
        if (view) {
          gl.uniform4f(
            view,
            (2 * CAMERA_DISTANCE * unit) / canvas.width,
            (2 * CAMERA_DISTANCE * unit) / canvas.height,
            (2 * centre.x) / canvas.width,
            (2 * centre.y) / canvas.height,
          );
        }
      },
    };
  };

  const lines = program(lineVertex, lineFragment);
  if (!lines) return null;
  const lineBuffer = gl.createBuffer();
  const lineUniforms = {
    ink: lines.uniform('ink'),
    dash: lines.uniform('dash'),
    shift: lines.uniform('shift'),
  };

  const stage: Stage = {
    gl,
    colors,
    ratio: 1,
    fineness: 1,
    edges: { left: -4, right: 4 },
    program,

    resize({ width, height, centerX, centerY, stage: stageHeight }) {
      stage.ratio = Math.min(devicePixelRatio, MAX_PIXEL_RATIO);
      canvas.width = Math.max(1, Math.round(width * stage.ratio));
      canvas.height = Math.max(1, Math.round(height * stage.ratio));
      gl.viewport(0, 0, canvas.width, canvas.height);
      stage.aim(centerX, centerY, stageHeight / VIEW_HEIGHT);
      stage.edges = {
        left: (-centerX * stage.ratio) / unit,
        right: ((width - centerX) * stage.ratio) / unit,
      };
    },

    aim(x, y, unitSize = unit / stage.ratio) {
      unit = Math.max(1, unitSize * stage.ratio);
      stage.fineness = Math.min(1, Math.max(0.5, unitSize / 27));
      centre = { x: x * stage.ratio - canvas.width / 2, y: canvas.height / 2 - y * stage.ratio };
    },

    clear() {
      gl.clearColor(0, 0, 0, 0);
      gl.depthMask(true);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
    },

    line(points, halfWidth, opacity, lift = 0) {
      if (points.length < 2) return;
      const half = halfWidth * stage.ratio;
      const projected = points.map(([x, y, z]) => {
        const depth = CAMERA_DISTANCE - z;
        const k = (CAMERA_DISTANCE / depth) * unit;
        return {
          x: x * k + centre.x,
          y: y * k + centre.y,
          z: (FAR + NEAR) / (FAR - NEAR) - (2 * FAR * NEAR) / ((FAR - NEAR) * depth) - lift,
        };
      });
      const last = projected.length - 1;
      const reach = half + 1;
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
          half,
          distance,
          alpha,
        ]);
      });
      for (let i = 0; i < last; i += 1) {
        const [a, b] = rails[i];
        const [c, d] = rails[i + 1];
        queue.push(...a, ...b, ...c, ...b, ...d, ...c);
      }
    },

    strokeLines(dash = [0, 0], shift = 0) {
      if (queue.length === 0) return;
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      lines.use(lineBuffer, 8, [
        ['clip', 4, 0],
        ['stroke', 4, 4],
      ]);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(queue), gl.DYNAMIC_DRAW);
      gl.uniform3fv(lineUniforms.ink, stage.colors.ink);
      gl.uniform2f(lineUniforms.dash, dash[0] * stage.ratio, dash[1] * stage.ratio);
      gl.uniform1f(lineUniforms.shift, shift * stage.ratio);
      gl.drawArrays(gl.TRIANGLES, 0, queue.length / 8);
      queue = [];
    },
  };
  return stage;
}
