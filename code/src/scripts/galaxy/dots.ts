// Paints the dots that everything in the sky is made of, up to ten thousand of them on every frame. The graphics card takes
// them all at once, each one as a square that knows how far it is from its middle. One by one, as arcs of a 2D canvas, they
// were most of what a frame took on a wide screen. That is still how they go where the card cannot be asked.

export interface Dots {
  /** Forgets what there was and starts again, over a sky of this size in CSS pixels. */
  begin(width: number, height: number): void;
  /** The colour of what comes next, as #RRGGBB. */
  ink(colour: string): void;
  dot(x: number, y: number, radius: number): void;
  /** The ink all over, on top of everything there was. */
  flood(): void;
  /** Shows them. */
  end(): void;
}

/** The dots of a 2D canvas: one path for each ink. */
export function arcsOn(context: CanvasRenderingContext2D): Dots {
  let [wide, tall] = [0, 0];
  return {
    begin(width, height) {
      [wide, tall] = [width, height];
      const scale = context.canvas.width / width;
      context.setTransform(scale, 0, 0, scale, 0, 0);
      context.clearRect(0, 0, width, height);
      context.beginPath();
    },
    ink(colour) {
      context.fill();
      context.beginPath();
      context.fillStyle = colour;
    },
    dot(x, y, radius) {
      context.moveTo(x + radius, y);
      context.arc(x, y, radius, 0, Math.PI * 2);
    },
    flood() {
      context.fillRect(0, 0, wide, tall);
    },
    end() {
      context.fill();
      context.beginPath();
    }
  };
}

/** What the card gets for each dot: across, down and radius, and its colour in the last four bytes. */
const NUMBERS = 4;
const BYTES = NUMBERS * 4;
/** The room there is at first. It doubles when it is not enough. */
const FIRST_ROOM = 8192;
const CORNERS = 4;

// Under this radius, in pixels of the screen, a dot cannot be drawn any smaller: it gets fainter, as an arc does.
const VERTEX = `#version 300 es
const float LEAST = 0.75;
layout(location = 0) in vec3 place;
layout(location = 1) in vec4 ink;
uniform vec2 sky;
uniform float scale;
out vec2 away;
flat out float radius;
flat out vec4 paint;
void main() {
  float own = place.z * scale;
  radius = max(own, LEAST);
  paint = ink * (own * own) / (radius * radius);
  away = (vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0) * (radius + 1.0);
  vec2 at = (place.xy + away / scale) / sky * 2.0 - 1.0;
  gl_Position = vec4(at.x, -at.y, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 away;
flat in float radius;
flat in vec4 paint;
out vec4 colour;
void main() {
  colour = paint * clamp(radius - length(away) + 0.5, 0.0, 1.0);
}`;

/** A colour as the card reads it: its bytes back to front, and nothing to see through. */
export const packed = (colour: string): number => {
  const value = Number.parseInt(colour.slice(1), 16);
  return ((0xff << 24) | ((value & 0xff) << 16) | (value & 0xff00) | (value >> 16)) >>> 0;
};

function programOf(gl: WebGL2RenderingContext): WebGLProgram | null {
  const program = gl.createProgram();
  for (const [kind, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(kind);
    if (shader === null) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) === true ? program : null;
}

/** The dots of a canvas that belongs to the card, or null where there is none to ask or it would be as slow as without it. */
export function cardOn(canvas: HTMLCanvasElement): Dots | null {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, stencil: false, failIfMajorPerformanceCaveat: true });
  const program = gl === null ? null : programOf(gl);
  if (gl === null || program === null) return null;
  const sky = gl.getUniformLocation(program, 'sky');
  const scale = gl.getUniformLocation(program, 'scale');

  let numbers = new Float32Array(FIRST_ROOM * NUMBERS);
  let colours = new Uint32Array(numbers.buffer);
  let count = 0;
  let paint = 0;
  let behind = 0;
  let room = 0;

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  for (const place of [0, 1]) {
    gl.enableVertexAttribArray(place);
    gl.vertexAttribDivisor(place, 1);
  }
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, BYTES, 0);
  gl.vertexAttribPointer(1, 4, gl.UNSIGNED_BYTE, true, BYTES, BYTES - 4);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  return {
    begin(width, height) {
      count = 0;
      behind = 0;
      // What the browser gave, which may be less than what was asked for.
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.uniform2f(sky, width, height);
      gl.uniform1f(scale, gl.drawingBufferWidth / width);
    },
    ink(colour) {
      paint = packed(colour);
    },
    dot(x, y, radius) {
      if ((count + 1) * NUMBERS > numbers.length) {
        const more = new Float32Array(numbers.length * 2);
        more.set(numbers);
        numbers = more;
        colours = new Uint32Array(more.buffer);
      }
      const at = count * NUMBERS;
      numbers[at] = x;
      numbers[at + 1] = y;
      numbers[at + 2] = radius;
      colours[at + 3] = paint;
      count += 1;
    },
    flood() {
      // Whatever was under it is not worth drawing.
      count = 0;
      behind = paint;
    },
    end() {
      if (room < numbers.byteLength) {
        room = numbers.byteLength;
        gl.bufferData(gl.ARRAY_BUFFER, room, gl.DYNAMIC_DRAW);
      }
      gl.clearColor((behind & 0xff) / 255, ((behind >> 8) & 0xff) / 255, ((behind >> 16) & 0xff) / 255, (behind >>> 24) / 255);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (count === 0) return;
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, numbers, 0, count * NUMBERS);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, CORNERS, count);
    }
  };
}
