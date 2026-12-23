// Turns a drawing into dots: his head, read from the same SVG that stands on the planet, and his name in the display face.
// Both are drawn once on a small hidden canvas and read back cell by cell, like a halftone screen. What he tells is not
// printed but acted out: see theatre.

import { pitchFor } from './shapes';

/** Blue only shows at night: the rest of the time it is the sky itself. */
export type Ink = 'paper' | 'orange' | 'over' | 'pale' | 'red' | 'canary' | 'blue';

export interface Dot {
  /** From the middle of the drawing, in units of the drawing's height. */
  readonly x: number;
  readonly y: number;
  readonly ink: Ink;
}

export interface Print {
  readonly dots: readonly Dot[];
  /** Distance between neighbours, in the same units. */
  readonly pitch: number;
  /** Width over height. */
  readonly aspect: number;
}

export interface Expression {
  readonly eyes: 'open' | 'shut';
  /** Path data in rig units. Null keeps the mouth he has. */
  readonly mouth: string | null;
}

const HEAD_BOX = { x: -72, y: -326, width: 156, height: 172 } as const;
const HEAD_PIXELS_PER_UNIT = 4;
const SEE_THROUGH = 110;

// Screens do not survive being read back, so each one is drawn as a flat key colour and turned into a checker of dots.
const BLUSH_KEY = 'rgb(255, 0, 255)';
const STUBBLE_KEY = 'rgb(0, 255, 255)';

type Reading = Ink | 'blush' | 'stubble';
const READINGS: ReadonlyArray<readonly [number, number, number, Reading]> = [
  [243, 236, 221, 'paper'],
  [255, 253, 246, 'paper'],
  [255, 90, 54, 'orange'],
  [31, 25, 42, 'over'],
  [31, 70, 196, 'pale'],
  [201, 211, 247, 'pale'],
  [244, 223, 126, 'canary'],
  [255, 42, 60, 'red'],
  [255, 0, 255, 'blush'],
  [0, 255, 255, 'stubble']
];

function read(red: number, green: number, blue: number): Reading {
  let best: Reading = 'paper';
  let nearest = Infinity;
  for (const [r, g, b, reading] of READINGS) {
    const distance = (r - red) ** 2 + (g - green) ** 2 + (b - blue) ** 2;
    if (distance < nearest) {
      nearest = distance;
      best = reading;
    }
  }
  return best;
}

function inkAt(reading: Reading, column: number, row: number): Ink {
  if (reading === 'blush') return (column + row) % 2 === 0 && row % 2 === 0 ? 'orange' : 'paper';
  if (reading === 'stubble') return (column + row) % 2 === 0 && row % 2 === 0 ? 'over' : 'paper';
  return reading;
}

/** Reads what is drawn into about this many dots. */
function screen(context: CanvasRenderingContext2D, dots: number): Print {
  const { width, height } = context.canvas;
  const { data } = context.getImageData(0, 0, width, height);
  const isInked = (at: number): boolean => (data[at + 3] ?? 0) > SEE_THROUGH;
  let covered = 0;
  for (let at = 0; at < width * height * 4; at += 4) covered += isInked(at) ? 1 : 0;
  const pitch = Math.max(1, pitchFor(covered, dots));
  const found: Dot[] = [];
  for (let row = 0; row * pitch < height; row += 1) {
    for (let column = 0; column * pitch < width; column += 1) {
      const x = (column + 0.5) * pitch;
      const y = (row + 0.5) * pitch;
      const at = (Math.min(height - 1, Math.floor(y)) * width + Math.min(width - 1, Math.floor(x))) * 4;
      if (!isInked(at)) continue;
      const reading = read(data[at] ?? 0, data[at + 1] ?? 0, data[at + 2] ?? 0);
      found.push({ x: (x - width / 2) / height, y: (y - height / 2) / height, ink: inkAt(reading, column, row) });
    }
  }
  return { dots: found, pitch: pitch / height, aspect: width / height };
}

function hiddenCanvas(width: number, height: number): CanvasRenderingContext2D {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width);
  canvas.height = Math.ceil(height);
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (context === null) throw new Error('No 2D canvas to read the drawing with');
  return context;
}

const PAINTED = ['fill', 'stroke', 'stroke-width', 'stroke-linejoin', 'stroke-linecap'] as const;

/** The head as a standalone SVG: page styles written into each shape, touch areas and screens taken out. */
function headMarkup(head: SVGGElement, expression: Expression): string {
  const copy = head.cloneNode(true);
  if (!(copy instanceof SVGGElement)) throw new Error('The head did not copy as a group');
  const shapes = 'path, circle, ellipse';
  const originals = Array.from(head.querySelectorAll(shapes));
  Array.from(copy.querySelectorAll(shapes)).forEach((shape, index) => {
    const original = originals[index];
    if (original === undefined || shape.matches('.op-hit, .op-edge, .op-anchor')) {
      shape.remove();
      return;
    }
    const style = getComputedStyle(original);
    for (const property of PAINTED) shape.setAttribute(property, style.getPropertyValue(property));
    const fill = original.getAttribute('fill') ?? '';
    if (fill.includes('dotO')) shape.setAttribute('fill', BLUSH_KEY);
    if (fill.includes('dotK')) shape.setAttribute('fill', STUBBLE_KEY);
    if (shape.matches('.mouth') && expression.mouth !== null) shape.setAttribute('d', expression.mouth);
  });
  copy.removeAttribute('style');
  copy.removeAttribute('transform');
  for (const posed of copy.querySelectorAll('[style]')) posed.removeAttribute('style');
  copy.querySelector('.op-eyes-open')?.setAttribute('visibility', expression.eyes === 'open' ? 'visible' : 'hidden');
  copy.querySelector('.op-eyes-shut')?.setAttribute('visibility', expression.eyes === 'shut' ? 'visible' : 'hidden');
  // Looking at whoever stands below.
  for (const pupil of copy.querySelectorAll('.pupil')) pupil.setAttribute('transform', 'translate(-1 4)');
  const { x, y, width, height } = HEAD_BOX;
  const pixels = `width="${width * HEAD_PIXELS_PER_UNIT}" height="${height * HEAD_PIXELS_PER_UNIT}"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${width} ${height}" ${pixels}>${new XMLSerializer().serializeToString(copy)}</svg>`;
}

/** His face in dots, turned to look the other way: the two of them face each other. */
export async function printFace(head: SVGGElement, expression: Expression, dots: number): Promise<Print> {
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(headMarkup(head, expression))}`;
  await image.decode();
  const context = hiddenCanvas(HEAD_BOX.width * HEAD_PIXELS_PER_UNIT, HEAD_BOX.height * HEAD_PIXELS_PER_UNIT);
  context.translate(context.canvas.width, 0);
  context.scale(-1, 1);
  context.drawImage(image, 0, 0, context.canvas.width, context.canvas.height);
  return screen(context, dots);
}

const NAME_SIZE = 220;
const NAME_LEADING = 0.94;

/** Lines of the display face in dots. Wait for the font before calling. */
export function printName(lines: readonly string[], fontFamily: string, dots: number): Print {
  const font = `400 ${NAME_SIZE}px ${fontFamily}`;
  const ruler = hiddenCanvas(8, 8);
  ruler.font = font;
  const width = Math.max(...lines.map((line) => ruler.measureText(line).width));
  // Room above the first line for the accent.
  const height = NAME_SIZE * (NAME_LEADING * lines.length + 0.16);
  const context = hiddenCanvas(width, height);
  context.font = font;
  context.fillStyle = 'rgb(243, 236, 221)';
  context.textBaseline = 'alphabetic';
  context.textAlign = 'center';
  lines.forEach((line, index) => context.fillText(line, context.canvas.width / 2, NAME_SIZE * (NAME_LEADING * (index + 1) + 0.06)));
  return screen(context, dots);
}
