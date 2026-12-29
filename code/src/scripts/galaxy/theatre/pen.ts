// What the stars draw with. On every frame a scene says where each of its parts is, from the one at the back to the one in
// front, and this knows which stars are in which part, which of them can be seen and how much light each one gets.
//
// The stars belong to the parts and go where they go: the ones in an arm move with that arm. What is behind something is
// found by laying every part on a grid, in the order they come (see plate). Distances are in scene units (SCENE).

import { hash } from '../../core/seed';
import type { Ink } from '../print';
import type { Point } from '../shapes';
import type { Cue } from './heard';
import { createPlate, type Stencil } from './plate';
import { scatter, spacing } from './scatter';
import { clamp, ease, mix } from './time';

/** The room a scene has. It can go past its edges: there is only sky there. */
export const SCENE = { width: 660, height: 440 } as const;

export const INKS: readonly Ink[] = ['blue', 'red', 'paper', 'orange', 'over', 'pale', 'canary'];

/** What a part is made of: its ink where the light falls on it, over most of it, and away from the light. */
export interface Cloth {
  readonly lit: Ink;
  readonly base: Ink;
  readonly shade: Ink;
  /** How much of the light it gives back. 1, unless it says something else. */
  readonly gain?: number;
  /** The same all over instead of rounded: how much light it has, 0 to 1. */
  readonly flat?: number;
  /** How small its stars get away from the light, in stars. */
  readonly least?: number;
  /** How much of it there is, 0 to 1: what comes from nowhere starts with little. */
  readonly there?: number;
  /** Some of its stars are something else: which ink, what share of them, and how big, in stars. */
  readonly flecks?: { readonly ink: Ink; readonly share: number; readonly size: number };
}
/** For what is not the same all over: how far from its start and how far to its side, from -1 to 1. */
export type Pattern = (along: number, across: number) => Cloth;

/** What can happen to any part. */
export interface State {
  /** How much of it is there, 0 to 1. Its stars come from around it, and go back there. */
  readonly shown?: number;
  /** How much of it has gone with the wind, 0 to 1, and where to. */
  readonly blown?: number;
  readonly wind?: Point;
  /** How far its stars wander from their place. */
  readonly loose?: number;
}

export interface RibbonMake {
  /** It bends at its corners, like a limb, and this is how round they are, 0 to 1. Without it, it is a curve through its points. */
  readonly joint?: number;
  /** Its ends are cut straight instead of rounded. */
  readonly cut?: boolean;
  /** How many pieces it is laid in. The more it bends, the more it needs. */
  readonly pieces?: number;
  /** What is behind it goes right up to its edge, with no sky in between. */
  readonly close?: boolean;
  /** How many stars it gets for its size, next to the rest. */
  readonly fine?: number;
}

/** Half of the width of a ribbon, all along or at each share of the way. */
export type Half = number | ((along: number) => number);

export interface Piece {
  /** Path data, in the units of the form. */
  readonly d: string;
  readonly cloth: Cloth;
  /** How far in from its edge it is still curving away. 0 is flat. Without it, it is a ball. */
  readonly round?: number;
}

/** A shape that goes around whole: a cup, a laptop, a house. The last piece is on top. */
export interface Form {
  readonly pieces: readonly Piece[];
  readonly box: { readonly left: number; readonly top: number; readonly width: number; readonly height: number };
  readonly fine?: number;
}

export interface Place extends Point {
  /** In degrees, clockwise. */
  readonly turn?: number;
  readonly size?: number;
  /** Seen in a mirror. */
  readonly flip?: boolean;
  /** How wide it is next to how tall, at the same area: under 1 it is thin and long. */
  readonly squash?: number;
  /** Which way it is wide or thin, in degrees, when it is not its own: what flies gets long the way it goes without turning. */
  readonly pull?: number;
}

/** A row of stars, one after another: a mouth, a thread, what a pencil leaves. */
export interface Stroke {
  readonly ink: Ink;
  /** The radius of its stars, and how far they are from each other. */
  readonly size: number;
  readonly apart?: number;
  /** What of it is there, from its start to its end. The rest waits at the point of the pencil. */
  readonly from?: number;
  readonly until?: number;
  readonly shown?: number;
  /** It takes away what is under it, instead of going over it. */
  readonly clears?: boolean;
}

/** A star that is in no part and says by itself where it is. */
export interface Speck extends Point {
  /** Its radius. */
  readonly size: number;
  readonly ink: Ink;
}

export interface Light {
  /** Where it is, or where it comes from if it has no reach: how far it is seen. */
  readonly at: Point;
  readonly reach?: number;
  /** How far in front of the drawing it is, next to how far it is to the side. */
  readonly near?: number;
  /** What there is where it does not get to. */
  readonly rest?: number;
  /** The ink of what it falls on, and of what is left in the dark. Without them, everything keeps its own. */
  readonly ink?: Ink;
  readonly dim?: Ink;
}

/** What is far from the middle of something seen up close goes out little by little, instead of being cut. */
export interface Veil {
  readonly at: Point;
  readonly wide: number;
  readonly tall: number;
  /** How much of the way out it takes to go, 0 to 1. */
  readonly soft?: number;
}

/** Where it is looked at from. */
export interface View {
  readonly at?: Point;
  readonly zoom?: number;
  readonly turn?: number;
}

export interface Pen {
  ribbon(id: string, along: readonly Point[], half: Half, cloth: Cloth | Pattern, state?: State, make?: RibbonMake): void;
  form(id: string, form: Form, place: Place, state?: State): void;
  line(id: string, along: readonly Point[], stroke: Stroke): void;
  /** One star, over everything drawn before it. */
  dot(id: string, x: number, y: number, size: number, ink: Ink): void;
  specks(id: string, count: number, each: (index: number) => Speck | null): void;
  /** For what is drawn from here on. */
  light(light: Light): void;
  veil(veil: Veil | null): void;
  view(view: View): void;
}

export interface Scene {
  /** Calm is how many seconds ago it was left there to be looked at, with nothing new to come. 0 while something is. */
  draw(pen: Pen, seconds: number, calm?: number): void;
  /** How long what happens in it takes. After that it only breathes. */
  readonly lasts: number;
  /** By when what it tells has been told and seen. Whoever tells it waits until then before going on. */
  readonly told: number;
  /** The moment that says it all, for whoever asked for less motion. */
  readonly best: number;
  /** What is heard while it happens. Nothing, in a few of them, on purpose. */
  readonly heard?: readonly Cue[];
  /** The moment the sky takes the colour of where they go on from here, how long it takes, and where in the picture it comes from. */
  readonly dawns?: Dawn;
}

export interface Dawn {
  readonly at: number;
  readonly seconds: number;
  readonly from: Point;
}

/** The stars of one part, one after another. */
export interface Share {
  readonly id: string;
  readonly first: number;
  readonly count: number;
}

/** A scene with its stars given out. */
export interface Play {
  readonly scene: Scene;
  readonly count: number;
  readonly shares: readonly Share[];
  /** From this star on they are lines and single stars, which go over the ones that fill something. */
  readonly over: number;
  /** Where each star is on the moment it was last asked for, how big, and its ink as an index into INKS. */
  readonly x: Float32Array;
  readonly y: Float32Array;
  readonly size: Float32Array;
  readonly ink: Uint8Array;
  /** Where each star is in its own part, whatever the part does. */
  readonly homeX: Float32Array;
  readonly homeY: Float32Array;
  at(seconds: number, calm?: number): void;
}

/** Where it is worked out what is behind what, in scene units, and how finely. */
const PLATE = { left: -150, top: -130, width: 960, height: 700, scale: 0.6 } as const;
/** From how much of a star under something on nothing of it is left, 0 to 1. */
const UNDER = 0.57;
/** How far around itself a form says what is there, for the sky it leaves, in its own units. */
const FORM_EDGE = 6;
/** The sky a part leaves around it, over what is behind it, in stars. */
const GAP = 0.62;
/** The stars are never closer than this, or a drawing with little in it would be a solid. */
const CLOSEST = 2.7;
/** The radius of the star in the dark and of the one in full light, in stars. Past a half they touch. */
const DOT = { dark: 0.2, bright: 0.6 } as const;
/** A dark ink works the other way around: it is all there in the shade and opens up in the light. */
const DARK_DOT = { dark: 0.6, bright: 0.44 } as const;
/** From how much light on a star has the ink of the light, and that of most of the part. */
const TONE = { lit: 0.82, base: 0.38 } as const;
const REST = 0.3;
const NEAR = 0.7;
/** What each star goes on from the one before it so that they never fall in step. */
const EVEN = 0.7548776662;
const PIECES = 14;
/** The rings a rounded end is made of, as angles. */
const RINGS = [0.02, 0.42, 0.8, 1.2] as const;
/** How much of what a ribbon narrows is seen in its light. Only its ends really turn away. */
const BODY_SLOPE = 0.2;
/** How many moments of a scene are looked at to know how big each part gets. */
const LOOKS = 26;
/** A line never takes more stars than this. */
const LONGEST = 420;
const SKYLIGHT: Light = { at: { x: -0.5, y: -0.78 } };
/** From how far the stars of something come when it forms, and how big they are on the way. */
const GATHER = { near: 26, far: 120, waits: 0.45, small: 0.9 } as const;
const BLOWN = { waits: 0.55, stray: 46 } as const;

/** The camera, or where something is, as the six numbers of a matrix. */
interface Matrix {
  readonly a: number;
  readonly b: number;
  readonly c: number;
  readonly d: number;
  readonly e: number;
  readonly f: number;
}
const STILL: Matrix = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };

const times = (m: Matrix, n: Matrix): Matrix => ({
  a: m.a * n.a + m.c * n.b,
  b: m.b * n.a + m.d * n.b,
  c: m.a * n.c + m.c * n.d,
  d: m.b * n.c + m.d * n.d,
  e: m.a * n.e + m.c * n.f + m.e,
  f: m.b * n.e + m.d * n.f + m.f
});
const seenFrom = (m: Matrix, { x, y }: Point): Point => ({ x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f });

function matrixOf({ x, y, turn = 0, size = 1, flip = false, squash = 1, pull = 0 }: Place): Matrix {
  const [angle, way] = [(turn * Math.PI) / 180, (pull * Math.PI) / 180];
  const [wide, tall] = [size * Math.sqrt(squash), size / Math.sqrt(squash)];
  const [along, aside] = [Math.cos(way), Math.sin(way)];
  const slanted = along * aside * (wide - tall);
  const mirror = flip ? -1 : 1;
  const stretched = { a: (along * along * wide + aside * aside * tall) * mirror, b: slanted * mirror, c: slanted, d: aside * aside * wide + along * along * tall, e: 0, f: 0 };
  return times({ a: Math.cos(angle), b: Math.sin(angle), c: -Math.sin(angle), d: Math.cos(angle), e: x, f: y }, stretched);
}

function cameraOf({ at = { x: SCENE.width / 2, y: SCENE.height / 2 }, zoom = 1, turn = 0 }: View): Matrix {
  const { a, b, c, d } = matrixOf({ x: 0, y: 0, turn, size: zoom });
  return { a, b, c, d, e: SCENE.width / 2 - a * at.x - c * at.y, f: SCENE.height / 2 - b * at.x - d * at.y };
}

// ---------- Ribbons ----------

/** A ribbon laid on this frame: its middle, which way its side is, and half of its width, at every station. */
interface Laid {
  readonly x: Float32Array;
  readonly y: Float32Array;
  readonly sideX: Float32Array;
  readonly sideY: Float32Array;
  readonly half: Float32Array;
  /** How far along it each station is. */
  readonly along: Float32Array;
  area: number;
}

const stationsOf = (pieces: number): number => pieces + 1 + RINGS.length * 2;

/** This far on from one of its ends, the way it was going there. */
function onwards(x: Float32Array, y: Float32Array, end: number, inward: 1 | -1, far: number): readonly [number, number] {
  const goX = (x[end] ?? 0) - (x[end + inward] ?? 0);
  const goY = (y[end] ?? 0) - (y[end + inward] ?? 0);
  const long = Math.sqrt(goX * goX + goY * goY);
  return long < 1e-6 ? [0, -inward * far] : [(goX / long) * far, (goY / long) * far];
}

const emptyLaid = (stations: number): Laid => ({
  x: new Float32Array(stations),
  y: new Float32Array(stations),
  sideX: new Float32Array(stations),
  sideY: new Float32Array(stations),
  half: new Float32Array(stations),
  along: new Float32Array(stations),
  area: 0
});

const CORNER_STEPS = 6;
const CURVE_STEPS = 8;

/** A curve through some points (Catmull-Rom), or a line between them, rounded at its corners. */
function bent(points: readonly Point[], joint: number | undefined): readonly Point[] {
  if (points.length < 3) return points;
  const at = (index: number): Point => points[clamp(index, 0, points.length - 1)] ?? { x: 0, y: 0 };
  const found: Point[] = [];
  if (joint === undefined) {
    for (let span = 0; span < points.length - 1; span += 1) {
      const [p, q, r, s] = [at(span - 1), at(span), at(span + 1), at(span + 2)];
      for (let step = 0; step < CURVE_STEPS; step += 1) {
        const t = step / CURVE_STEPS;
        const curve = (a: number, b: number, c: number, d: number): number =>
          0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
        found.push({ x: curve(p.x, q.x, r.x, s.x), y: curve(p.y, q.y, r.y, s.y) });
      }
    }
    found.push(at(points.length - 1));
    return found;
  }
  found.push(at(0));
  for (let corner = 1; corner < points.length - 1; corner += 1) {
    const [before, here, after] = [at(corner - 1), at(corner), at(corner + 1)];
    const reach = joint * 0.5;
    const start = { x: mix(here.x, before.x, reach), y: mix(here.y, before.y, reach) };
    const end = { x: mix(here.x, after.x, reach), y: mix(here.y, after.y, reach) };
    for (let step = 0; step <= CORNER_STEPS; step += 1) {
      const t = step / CORNER_STEPS;
      const left = 1 - t;
      found.push({ x: left * left * start.x + 2 * left * t * here.x + t * t * end.x, y: left * left * start.y + 2 * left * t * here.y + t * t * end.y });
    }
  }
  found.push(at(points.length - 1));
  return found;
}

/** How far along each point of a line is. */
function measured(line: readonly Point[]): readonly number[] {
  const lengths = [0];
  for (let index = 1; index < line.length; index += 1) {
    const [from, to] = [line[index - 1], line[index]];
    lengths.push((lengths[index - 1] ?? 0) + (from === undefined || to === undefined ? 0 : Math.hypot(to.x - from.x, to.y - from.y)));
  }
  return lengths;
}

function lay(into: Laid, points: readonly Point[], half: Half, grown: number, make: RibbonMake, pieces: number): void {
  const curve = bent(points, make.joint);
  const lengths = measured(curve);
  const total = lengths.at(-1) ?? 0;
  const rings = RINGS.length;
  let span = 0;
  for (let piece = 0; piece <= pieces; piece += 1) {
    const wanted = (piece / pieces) * total;
    while (span < curve.length - 2 && (lengths[span + 1] ?? 0) < wanted) span += 1;
    const from = curve[span];
    const to = curve[span + 1] ?? from;
    if (from === undefined || to === undefined) return;
    const start = lengths[span] ?? 0;
    const stretch = (lengths[span + 1] ?? start) - start;
    const share = stretch === 0 ? 0 : (wanted - start) / stretch;
    const station = piece + rings;
    into.x[station] = mix(from.x, to.x, share);
    into.y[station] = mix(from.y, to.y, share);
    into.half[station] = Math.max(0.01, (typeof half === 'number' ? half : half(piece / pieces)) * grown);
  }

  // The rounded ends go on in the direction the ribbon had there.
  const last = rings + pieces;
  const round = (end: number, inward: number, place: (ring: number) => number): void => {
    const x = into.x[end] ?? 0;
    const y = into.y[end] ?? 0;
    const backX = x - (into.x[end + inward] ?? 0);
    const backY = y - (into.y[end + inward] ?? 0);
    const away = Math.hypot(backX, backY);
    const radius = into.half[end] ?? 0;
    // One that has no length is a ball, and it has to go on somewhere.
    const goX = away < 1e-6 ? 0 : backX / away;
    const goY = away < 1e-6 ? -inward : backY / away;
    RINGS.forEach((angle, ring) => {
      const out = make.cut === true ? 0 : radius * Math.cos(angle);
      into.x[place(ring)] = x + goX * out;
      into.y[place(ring)] = y + goY * out;
      into.half[place(ring)] = make.cut === true ? radius : Math.max(0.01, radius * Math.sin(angle));
    });
  };
  round(rings, 1, (ring) => ring);
  round(last, -1, (ring) => last + rings - ring);

  const stations = into.x.length;
  let gone = 0;
  into.area = 0;
  for (let station = 0; station < stations; station += 1) {
    const before = Math.max(0, station - 1);
    const after = Math.min(stations - 1, station + 1);
    const dx = (into.x[after] ?? 0) - (into.x[before] ?? 0);
    const dy = (into.y[after] ?? 0) - (into.y[before] ?? 0);
    const length = Math.hypot(dx, dy);
    into.sideX[station] = length < 1e-6 ? (into.sideX[before] ?? 1) : dy / length;
    into.sideY[station] = length < 1e-6 ? (into.sideY[before] ?? 0) : -dx / length;
    if (station > 0) {
      const step = Math.hypot((into.x[station] ?? 0) - (into.x[before] ?? 0), (into.y[station] ?? 0) - (into.y[before] ?? 0));
      gone += step;
      into.area += step * ((into.half[station] ?? 0) + (into.half[before] ?? 0));
    }
    into.along[station] = gone;
  }
}

/** The station a place along a ribbon comes after. */
function stationAt({ along }: Laid, wanted: number): number {
  let low = 0;
  let high = along.length - 2;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if ((along[middle] ?? 0) <= wanted) low = middle;
    else high = middle - 1;
  }
  return low;
}

// ---------- Forms ----------

/** A form read once: which of its pieces is on top at each place, and how far that place is from the edge of the piece. */
interface Reading extends Stencil {
  /** Where its first cell is, and how many of them a unit takes. */
  readonly left: number;
  readonly up: number;
  readonly scale: number;
  readonly pieces: readonly { readonly x: number; readonly y: number; readonly wide: number; readonly tall: number; readonly area: number }[];
  /** How much of it there is, in its own units. */
  readonly area: number;
}

function hidden(width: number, height: number): CanvasRenderingContext2D {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (context === null) throw new Error('No 2D canvas to work out the drawing with');
  return context;
}

/** How far each cell is from one of something else, in cells. There is nothing in the ones at the edge: see FORM_EDGE. */
function* depths(top: Uint8Array, across: number, down: number): Generator<void, Float32Array> {
  const deep = new Float32Array(across * down).fill(1e6);
  const sweep = (from: number, until: number, step: 1 | -1): void => {
    const [beside, above, corner, other] = [-step, -step * across, -step * (across + 1), -step * (across - 1)];
    for (let at = from; at !== until; at += step) {
      const column = at % across;
      if (column === 0 || column === across - 1) continue;
      const own = top[at];
      const straight = Math.min(top[at + beside] === own ? (deep[at + beside] ?? 0) : -0.5, top[at + above] === own ? (deep[at + above] ?? 0) : -0.5) + 1;
      const slanted = Math.min(top[at + corner] === own ? (deep[at + corner] ?? 0) : 0.5 - Math.SQRT2, top[at + other] === own ? (deep[at + other] ?? 0) : 0.5 - Math.SQRT2) + Math.SQRT2;
      deep[at] = Math.min(deep[at] ?? 0, straight, slanted);
    }
  };
  // There, and back.
  sweep(across, across * (down - 1), 1);
  yield;
  sweep(across * (down - 1) - 1, across - 1, -1);
  return deep;
}

const UNREAD: Reading = { left: 0, up: 0, across: 0, down: 0, scale: 1, top: new Uint8Array(0), deep: new Float32Array(0), pieces: [], area: 0 };
const readings = new WeakMap<Form, Reading>();
/** Little by little, for the same reason as the whole scene: see rehearse. */
function* read(form: Form): Generator<void, Reading> {
  const known = readings.get(form);
  if (known !== undefined) return known;
  const { box } = form;
  const [left, up] = [box.left - FORM_EDGE, box.top - FORM_EDGE];
  const [width, height] = [box.width + FORM_EDGE * 2, box.height + FORM_EDGE * 2];
  const scale = clamp(260 / Math.max(width, height), 0.6, 4);
  const across = Math.ceil(width * scale);
  const down = Math.ceil(height * scale);
  const context = hidden(across, down);
  const top = new Uint8Array(across * down);
  const boxes: { readonly x: number; readonly y: number; readonly wide: number; readonly tall: number }[] = [];
  for (const [piece, { d }] of form.pieces.entries()) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, across, down);
    context.setTransform(scale, 0, 0, scale, -left * scale, -up * scale);
    context.fill(new Path2D(d));
    const { data } = context.getImageData(0, 0, across, down);
    let [x0, y0, x1, y1] = [across, down, 0, 0];
    for (let at = 0; at < top.length; at += 1) {
      if ((data[at * 4 + 3] ?? 0) < 128) continue;
      top[at] = piece + 1;
      const x = at % across;
      const y = Math.floor(at / across);
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
    boxes.push({ x: left + (x0 + x1) / 2 / scale, y: up + (y0 + y1) / 2 / scale, wide: Math.max(1, (x1 - x0) / 2 / scale), tall: Math.max(1, (y1 - y0) / 2 / scale) });
    yield;
  }
  const areas = new Float32Array(boxes.length + 1);
  for (const piece of top) areas[piece] = (areas[piece] ?? 0) + 1 / (scale * scale);
  const pieces = boxes.map((box, piece) => ({ ...box, area: areas[piece + 1] ?? 0 }));
  const reading: Reading = {
    left,
    up,
    across,
    down,
    scale,
    top,
    deep: (yield* depths(top, across, down)).map((far) => far / scale),
    pieces,
    area: pieces.reduce((sum, { area }) => sum + area, 0)
  };
  readings.set(form, reading);
  return reading;
}

// ---------- The parts of a scene ----------

/** What every part has, whatever it is. */
interface Common {
  readonly id: string;
  first: number;
  count: number;
  /** On this frame: whether it has been drawn, where in the order, and in what light. */
  isUp: boolean;
  mark: number;
  light: Light;
  veil: Veil | null;
  /** Where it is the first time it is seen, for its stars to wait there. */
  anchor: Point | null;
}
/** What the ones that are filled with stars have. */
interface Filled extends Common {
  /** As big as it gets, in square units, and how big it is now. */
  area: number;
  now: number;
  fine: number;
  state: State;
}
interface RibbonPart extends Filled {
  readonly make: RibbonMake;
  readonly laid: Laid;
  /** As it was when it was at its largest: how its stars are given out. */
  readonly widest: Laid;
  cloth: Cloth | Pattern;
  /** Of each star: the station it comes after, how far on the way to the next, and how far to the side. */
  station: Uint8Array;
  between: Float32Array;
  across: Float32Array;
}
interface FormPart extends Filled {
  readonly form: Form;
  reading: Reading;
  /** How much bigger than its own units its area gets to be. */
  most: number;
  matrix: Matrix;
  /** Of each star: where it is, its piece, and which way the drawing faces there. */
  places: Float32Array;
  piece: Uint8Array;
  facing: Float32Array;
}
interface LinePart extends Common {
  curve: readonly Point[];
  lengths: readonly number[];
  stroke: Stroke;
  grown: number;
}
interface SpeckPart extends Common {
  each: (index: number) => Speck | null;
  camera: Matrix;
}

const seedOf = (id: string): number => Array.from(id).reduce((sum, letter, index) => (sum + letter.charCodeAt(0) * (index * 7 + 3)) % 9973, 0);

const inkIndex = Object.fromEntries(INKS.map((ink, index) => [ink, index])) as Readonly<Record<Ink, number>>;
const isDark = (ink: Ink): boolean => ink === 'over' || ink === 'blue';

/** What tells one star from another, the same in every scene. */
interface Luck {
  readonly chance: Float32Array;
  readonly other: Float32Array;
  /** Like chance, but whatever share of the stars is taken with it, they are all over the part and not in heaps. */
  readonly even: Float32Array;
}
let luck: Luck = { chance: new Float32Array(0), other: new Float32Array(0), even: new Float32Array(0) };
/** For this many stars or more. */
function luckOf(stars: number): Luck {
  if (luck.chance.length >= stars) return luck;
  const each = (roll: (star: number) => number): Float32Array => new Float32Array(stars).map((_, star) => roll(star));
  luck = { chance: each((star) => hash(star + 0.37)), other: each((star) => hash(star + 0.83)), even: each((star) => (star * EVEN) % 1) };
  return luck;
}

/**
 * Gives a scene its stars, as many as these, and keeps them in their parts whatever happens. It takes longer than a frame
 * has, so it stops many times on the way and whoever asks for it says when it goes on.
 */
export function* rehearse(scene: Scene, stars: number): Generator<void, Play> {
  const ribbons = new Map<string, RibbonPart>();
  const forms = new Map<string, FormPart>();
  const lines = new Map<string, LinePart>();
  const specks = new Map<string, SpeckPart>();
  const taken = new Set<string>();
  const plate = createPlate(PLATE);
  let camera = STILL;
  let light = SKYLIGHT;
  let veil: Veil | null = null;
  let gap = 2.2;
  let isLooking = true;
  let marks = 0;

  const known = <P extends Common>(parts: Map<string, P>, id: string, make: () => P): P => {
    if (taken.has(id)) throw new Error(`${id} is drawn twice in the same frame`);
    taken.add(id);
    const old = parts.get(id);
    if (old === undefined && !isLooking) throw new Error(`${id} was not there when the stars were given out`);
    const part = old ?? make();
    if (old === undefined) parts.set(id, part);
    marks += 1;
    part.isUp = true;
    part.mark = marks;
    part.veil = veil;
    part.light = light.reach === undefined ? light : { ...light, at: seenFrom(camera, light.at), reach: light.reach * Math.hypot(camera.a, camera.b) };
    return part;
  };
  const common = (id: string): Common => ({ id, first: 0, count: 0, isUp: false, mark: 0, light, veil, anchor: null });
  const filled = (id: string, fine = 1): Filled => ({ ...common(id), area: 0, now: 0, fine, state: {} });

  /** Its silhouette, and the sky it leaves around it over what is behind. */
  const cover = (mark: number, { x, y, sideX, sideY, half }: Laid, around: number): void => {
    const last = x.length - 1;
    const rings = RINGS.length;
    // Its ends have sky around them too.
    const [startX, startY] = onwards(x, y, rings, 1, around);
    const [endX, endY] = onwards(x, y, last - rings, -1, around);
    let [leftX, leftY, rightX, rightY] = [0, 0, 0, 0];
    for (let station = 0; station <= last; station += 1) {
      const out = station < rings ? Math.cos(RINGS[station] ?? 0) : station > last - rings ? Math.cos(RINGS[last - station] ?? 0) : 0;
      const [goX, goY] = station < rings ? [startX, startY] : [endX, endY];
      const atX = (x[station] ?? 0) + goX * out;
      const atY = (y[station] ?? 0) + goY * out;
      const wide = (half[station] ?? 0) + around;
      const [awayX, awayY] = [(sideX[station] ?? 0) * wide, (sideY[station] ?? 0) * wide];
      if (station > 0) plate.quad(mark, leftX, leftY, atX + awayX, atY + awayY, atX - awayX, atY - awayY, rightX, rightY);
      [leftX, leftY, rightX, rightY] = [atX + awayX, atY + awayY, atX - awayX, atY - awayY];
    }
  };
  /** Something that is still coming, or that has gone, hides nothing. */
  const isThere = ({ shown = 1, blown = 0 }: State): boolean => shown > 0.7 && blown < 0.45;

  const pen: Pen = {
    ribbon(id, along, half, cloth, state = {}, make = {}) {
      const pieces = make.pieces ?? PIECES;
      const part = known(ribbons, id, () => ({
        ...filled(id, make.fine),
        make,
        laid: emptyLaid(stationsOf(pieces)),
        widest: emptyLaid(stationsOf(pieces)),
        cloth,
        station: new Uint8Array(0),
        between: new Float32Array(0),
        across: new Float32Array(0)
      }));
      const { laid, widest } = part;
      lay(laid, along.map((point) => seenFrom(camera, point)), half, Math.hypot(camera.a, camera.b), make, pieces);
      part.cloth = cloth;
      part.state = state;
      part.now = laid.area;
      if (isLooking) {
        part.anchor ??= { x: laid.x[RINGS.length] ?? 0, y: laid.y[RINGS.length] ?? 0 };
        if (laid.area <= part.area) return;
        part.area = laid.area;
        widest.area = laid.area;
        for (const key of ['x', 'y', 'sideX', 'sideY', 'half', 'along'] as const) widest[key].set(laid[key]);
        return;
      }
      if (isThere(state)) cover(part.mark, laid, make.close === true ? 0 : gap);
    },
    form(id, form, place, state = {}) {
      const part = known(forms, id, () => ({ ...filled(id, form.fine), form, reading: UNREAD, most: 0, matrix: STILL, places: new Float32Array(0), piece: new Uint8Array(0), facing: new Float32Array(0) }));
      const matrix = times(camera, matrixOf(place));
      const grown = Math.abs(matrix.a * matrix.d - matrix.b * matrix.c);
      part.matrix = matrix;
      part.state = state;
      part.now = part.reading.area * grown;
      if (isLooking) {
        part.anchor ??= { x: matrix.e, y: matrix.f };
        part.most = Math.max(part.most, grown);
        return;
      }
      if (!isThere(state) || grown < 1e-4) return;
      const { reading } = part;
      const cell = { x: reading.left, y: reading.up, size: 1 / reading.scale };
      plate.stamp(part.mark, reading, times(matrix, matrixOf(cell)), gap / Math.sqrt(grown));
    },
    line(id, along, stroke) {
      const part = known(lines, id, () => ({ ...common(id), curve: [], lengths: [], stroke, grown: 1 }));
      part.curve = bent(along, undefined).map((point) => seenFrom(camera, point));
      part.lengths = measured(part.curve);
      part.stroke = stroke;
      part.grown = Math.hypot(camera.a, camera.b);
      if (isLooking) {
        part.anchor ??= part.curve[0] ?? null;
        const apart = (stroke.apart ?? stroke.size * 1.9) * part.grown;
        part.count = Math.min(LONGEST, Math.max(part.count, Math.ceil((part.lengths.at(-1) ?? 0) / apart) + 1));
        return;
      }
      const { from = 0, until = 1, shown = 1 } = stroke;
      if (stroke.clears !== true || shown < 0.5 || until <= from) return;
      const wide = stroke.size * part.grown + gap / 2;
      const total = Math.max(1e-6, part.lengths.at(-1) ?? 0);
      part.curve.forEach((end, index) => {
        const start = part.curve[index - 1];
        const gone = (part.lengths[index] ?? 0) / total;
        if (start === undefined || gone < from - 0.02 || gone > until + 0.02) return;
        const long = Math.max(1e-6, Math.sqrt((end.x - start.x) ** 2 + (end.y - start.y) ** 2));
        const [goX, goY] = [((end.x - start.x) / long) * wide, ((end.y - start.y) / long) * wide];
        plate.quad(part.mark, start.x - goX + goY, start.y - goY - goX, end.x + goX + goY, end.y + goY - goX, end.x + goX - goY, end.y + goY + goX, start.x - goX - goY, start.y - goY + goX);
      });
    },
    dot(id, x, y, size, ink) {
      const part = known(specks, id, () => ({ ...common(id), count: 1, each: () => null, camera }));
      part.camera = camera;
      part.each = () => ({ x, y, size, ink });
      if (isLooking) part.anchor ??= seenFrom(camera, { x, y });
    },
    specks(id, count, each) {
      const part = known(specks, id, () => ({ ...common(id), count, each, camera }));
      part.count = Math.max(part.count, count);
      part.each = each;
      part.camera = camera;
      if (!isLooking || part.anchor !== null) return;
      const first = each(0);
      part.anchor = first === null ? null : seenFrom(camera, first);
    },
    light(next) {
      light = next;
    },
    veil(next) {
      veil = next;
    },
    view(next) {
      camera = cameraOf(next);
    }
  };

  const run = (seconds: number, calm = 0): void => {
    camera = STILL;
    light = SKYLIGHT;
    veil = null;
    marks = 0;
    taken.clear();
    for (const parts of [ribbons, forms, lines, specks]) for (const part of parts.values()) part.isUp = false;
    scene.draw(pen, seconds, calm);
  };

  // Looks at all of it once to know how big each part gets, and gives every one the stars it needs at its largest.
  for (let look = 0; look < LOOKS; look += 1) {
    run((look / (LOOKS - 1)) * scene.lasts);
    yield;
  }
  isLooking = false;
  for (const part of forms.values()) {
    part.reading = yield* read(part.form);
    part.area = part.reading.area * part.most;
  }
  const fills = [...ribbons.values(), ...forms.values()];
  const single = [...lines.values(), ...specks.values()];
  const parts = [...fills, ...single];
  const left = Math.max(0, stars - single.reduce((sum, { count }) => sum + count, 0));
  const all = fills.reduce((sum, { area, fine }) => sum + area * fine, 0);
  const each = Math.max((CLOSEST / 1.0746) ** 2, all / Math.max(1, left * 0.995));
  let count = 0;
  for (const part of fills) part.count = Math.max(2, Math.floor((part.area * part.fine) / each));
  for (const part of parts) {
    part.count = Math.max(0, Math.min(part.count, stars - count));
    part.first = count;
    count += part.count;
  }
  gap = spacing(all, left) * GAP;
  gap = Math.min(3.4, Math.max(1.5, gap));

  const x = new Float32Array(count);
  const y = new Float32Array(count);
  const size = new Float32Array(count);
  const ink = new Uint8Array(count);
  const homeX = new Float32Array(count);
  const homeY = new Float32Array(count);
  const { chance, other, even } = luckOf(count);
  for (const { first, count: own, anchor } of parts) {
    x.fill(anchor?.x ?? SCENE.width / 2, first, first + own);
    y.fill(anchor?.y ?? SCENE.height / 2, first, first + own);
  }

  for (const part of ribbons.values()) {
    const { widest, count: own, first } = part;
    const { along, half } = widest;
    const total = along.at(-1) ?? 0;
    const most = half.reduce((wide, one) => Math.max(wide, one), 0);
    const wideAt = (where: number): readonly [half: number, slope: number, station: number] => {
      const station = stationAt(widest, where);
      const from = along[station] ?? 0;
      const step = Math.max(1e-6, (along[station + 1] ?? from) - from);
      const [here, next] = [half[station] ?? 0, half[station + 1] ?? 0];
      return [mix(here, next, clamp((where - from) / step)), (next - here) / step, station];
    };
    const isCut = part.make.cut === true;
    const places = yield* scatter(
      {
        left: 0,
        top: -most,
        width: total,
        height: most * 2,
        area: widest.area,
        depth: (where, aside) => {
          if (where < 0 || where > total) return Math.min(where, total - where);
          const [wide, slope] = wideAt(where);
          const across = (wide - Math.abs(aside)) / Math.hypot(1, slope);
          return isCut ? Math.min(across, where, total - where) : across;
        }
      },
      own,
      seedOf(part.id)
    );
    part.station = new Uint8Array(own);
    part.between = new Float32Array(own);
    part.across = new Float32Array(own);
    for (let star = 0; star < own; star += 1) {
      const where = clamp(places[star * 2] ?? 0, 0, total);
      const [wide, , station] = wideAt(where);
      const from = along[station] ?? 0;
      part.station[star] = station;
      part.between[star] = clamp((where - from) / Math.max(1e-6, (along[station + 1] ?? from) - from));
      part.across[star] = clamp((places[star * 2 + 1] ?? 0) / Math.max(0.01, wide), -1, 1);
      homeX[first + star] = total === 0 ? 0 : where / total;
      homeY[first + star] = part.across[star] ?? 0;
    }
  }

  for (const part of forms.values()) {
    const { form, reading, count: own, first } = part;
    const { box } = form;
    const { left: fromX, up: fromY, across, down, scale, top, deep } = reading;
    part.places = new Float32Array(own * 2);
    part.piece = new Uint8Array(own);
    part.facing = new Float32Array(own * 2);
    let given = 0;
    const last = reading.pieces.reduce((most, { area }, index) => (area > (reading.pieces[most]?.area ?? 0) ? index : most), 0);
    const shares = reading.pieces.map(({ area }) => Math.floor((area / Math.max(1e-6, reading.area)) * own));
    shares[last] = (shares[last] ?? 0) + own - shares.reduce((sum, share) => sum + share, 0);
    for (const [index, piece] of reading.pieces.entries()) {
      const share = shares[index] ?? 0;
      if (share <= 0) continue;
      const pixel = (atX: number, atY: number): number => {
        const [column, row] = [Math.floor((atX - fromX) * scale), Math.floor((atY - fromY) * scale)];
        return column < 0 || row < 0 || column >= across || row >= down ? -1 : row * across + column;
      };
      const depth = (atX: number, atY: number): number => {
        const at = pixel(atX, atY);
        return at < 0 || top[at] !== index + 1 ? -0.5 / scale : (deep[at] ?? 0);
      };
      const places = yield* scatter({ left: piece.x - piece.wide, top: piece.y - piece.tall, width: piece.wide * 2, height: piece.tall * 2, area: piece.area, depth }, share, seedOf(part.id) + index * 31);
      const round = form.pieces[index]?.round;
      const feel = 1.5 / scale;
      for (let star = 0; star < share; star += 1) {
        const [atX, atY] = [places[star * 2] ?? 0, places[star * 2 + 1] ?? 0];
        const into = given + star;
        part.places[into * 2] = atX;
        part.places[into * 2 + 1] = atY;
        part.piece[into] = index;
        if (round === undefined) {
          part.facing[into * 2] = (atX - piece.x) / piece.wide;
          part.facing[into * 2 + 1] = (atY - piece.y) / piece.tall;
        } else if (round > 0) {
          const slopeX = depth(atX + feel, atY) - depth(atX - feel, atY);
          const slopeY = depth(atX, atY + feel) - depth(atX, atY - feel);
          const steep = Math.max(1e-6, Math.hypot(slopeX, slopeY));
          const away = 1 - clamp(depth(atX, atY) / round);
          part.facing[into * 2] = (-slopeX / steep) * away;
          part.facing[into * 2 + 1] = (-slopeY / steep) * away;
        }
        homeX[first + into] = (atX - box.left) / box.width;
        homeY[first + into] = (atY - box.top) / box.height;
      }
      given += share;
    }
  }

  // ---------- Every frame ----------

  /** How much light there is where something faces that way. */
  const toneAt = ({ at, reach, near = NEAR, rest = REST }: Light, cloth: Cloth, atX: number, atY: number, faceX: number, faceY: number, face: number): number => {
    const isFar = reach === undefined;
    const goX = isFar ? at.x : at.x - atX;
    const goY = isFar ? at.y : at.y - atY;
    // Not hypot: it is ten times slower, and this is asked for every star of every frame.
    const flat = Math.sqrt(goX * goX + goY * goY);
    const front = isFar ? near : near * Math.max(flat, reach * 0.3);
    const long = Math.max(1e-6, Math.sqrt(goX * goX + goY * goY + front * front));
    const left = isFar ? 1 : 1 / (1 + (flat / reach) ** 2 * 1.6);
    const falls = cloth.flat ?? Math.max(0, (faceX * goX + faceY * goY + face * front) / long);
    return clamp((rest + (1 - rest) * falls * left) * (cloth.gain ?? 1));
  };

  /** Gives a star its size and its ink, for a place with this much light. */
  const inkIn = (star: number, cloth: Cloth, { ink: lit = cloth.lit, dim = cloth.shade }: Light, tone: number, full: number): void => {
    const apart = cloth.there === undefined ? full : full * clamp((cloth.there - (other[star] ?? 0) * 0.6) / 0.4);
    const { flecks } = cloth;
    if (flecks !== undefined && (even[star] ?? 0) < flecks.share) {
      size[star] = apart * flecks.size;
      ink[star] = inkIndex[flecks.ink];
      return;
    }
    const one = tone > TONE.lit ? (isDark(cloth.lit) ? cloth.lit : lit) : tone > TONE.base ? cloth.base : isDark(cloth.shade) ? cloth.shade : dim;
    size[star] = apart * (isDark(one) ? mix(DARK_DOT.dark, DARK_DOT.bright, tone) : mix(cloth.least ?? DOT.dark, DOT.bright, tone));
    ink[star] = inkIndex[one];
  };

  /** What happens to a star of a part that is coming, going or loose. */
  const stray = (star: number, { shown = 1, blown = 0, wind = { x: 0, y: 0 }, loose = 0 }: State, seconds: number): void => {
    const roll = chance[star] ?? 0;
    const turn = other[star] ?? 0;
    if (loose > 0) {
      x[star] = (x[star] ?? 0) + Math.sin(seconds * mix(0.7, 1.9, roll) + turn * 44) * loose;
      y[star] = (y[star] ?? 0) + Math.cos(seconds * mix(0.6, 1.7, turn) + roll * 37) * loose;
    }
    if (shown < 1) {
      const here = ease(shown, roll * GATHER.waits, roll * GATHER.waits + 1 - GATHER.waits);
      const angle = turn * Math.PI * 2 + (1 - here) * 1.3;
      const away = mix(GATHER.near, GATHER.far, hash(star + 0.11)) * (1 - here);
      x[star] = (x[star] ?? 0) + Math.cos(angle) * away;
      y[star] = (y[star] ?? 0) + Math.sin(angle) * away;
      size[star] = here === 0 ? 0 : mix(Math.min(GATHER.small, size[star] ?? 0), size[star] ?? 0, here * here);
    }
    if (blown > 0) {
      const gone = clamp((blown - roll * BLOWN.waits) / (1 - BLOWN.waits));
      if (gone === 0) return;
      const turned = Math.sin(gone * 5 + turn * 9) * BLOWN.stray * gone;
      x[star] = (x[star] ?? 0) + wind.x * gone * gone - wind.y * 0.004 * turned;
      y[star] = (y[star] ?? 0) + wind.y * gone * gone + (0.4 + Math.abs(wind.x) * 0.002) * turned;
      size[star] = (size[star] ?? 0) * (1 - gone);
    }
  };

  /** Takes a star away when something in front of it is over it, little by little as it goes under its edge. */
  const hide = (star: number, mark: number): void => {
    if ((size[star] ?? 0) === 0) return;
    const under = plate.over(mark, x[star] ?? 0, y[star] ?? 0);
    if (under > 0) size[star] = (size[star] ?? 0) * Math.max(0, 1 - under / UNDER);
  };

  const goOut = ({ first, count: own, veil: over }: Common): void => {
    if (over === null) return;
    const { at: middle, wide, tall, soft = 0.3 } = over;
    for (let star = first; star < first + own; star += 1) {
      const out = Math.hypot(((x[star] ?? 0) - middle.x) / wide, ((y[star] ?? 0) - middle.y) / tall);
      if (out > 1 - soft) size[star] = (size[star] ?? 0) * (1 - ease(out, 1 - soft, 1));
    }
  };

  const gone = ({ first, count: own }: Common): void => {
    size.fill(0, first, first + own);
  };

  let drawn = { seconds: NaN, calm: 0 };
  const at = (seconds: number, calm = 0): void => {
    if (seconds === drawn.seconds && calm === drawn.calm) return;
    drawn = { seconds, calm };
    plate.clear();
    run(seconds, calm);

    for (const part of ribbons.values()) {
      if (!part.isUp) {
        gone(part);
        continue;
      }
      const { laid, cloth, light: own, state, mark, first, station, between, across } = part;
      const apart = spacing(part.now, part.count);
      const total = Math.max(1e-6, laid.along.at(-1) ?? 0);
      const isPlain = typeof cloth !== 'function';
      const isStray = (state.shown ?? 1) < 1 || (state.blown ?? 0) > 0 || (state.loose ?? 0) > 0;
      for (let index = 0; index < part.count; index += 1) {
        const star = first + index;
        const here = station[index] ?? 0;
        const share = between[index] ?? 0;
        const aside = across[index] ?? 0;
        const sideX = mix(laid.sideX[here] ?? 0, laid.sideX[here + 1] ?? 0, share);
        const sideY = mix(laid.sideY[here] ?? 0, laid.sideY[here + 1] ?? 0, share);
        const [half, next] = [laid.half[here] ?? 0, laid.half[here + 1] ?? 0];
        const wide = mix(half, next, share);
        const starX = mix(laid.x[here] ?? 0, laid.x[here + 1] ?? 0, share) + sideX * wide * aside;
        const starY = mix(laid.y[here] ?? 0, laid.y[here + 1] ?? 0, share) + sideY * wide * aside;
        x[star] = starX;
        y[star] = starY;
        // It curves away to its sides, and to its ends where it gets thinner.
        const step = Math.max(1e-6, (laid.along[here + 1] ?? 0) - (laid.along[here] ?? 0));
        const slope = ((next - half) / step) * (here < RINGS.length || here >= laid.x.length - 1 - RINGS.length ? 1 : BODY_SLOPE);
        const front = Math.sqrt(Math.max(0, 1 - aside * aside));
        const ends = (slope / Math.sqrt(1 + slope * slope)) * front;
        const one = isPlain ? cloth : cloth(mix(laid.along[here] ?? 0, laid.along[here + 1] ?? 0, share) / total, aside);
        const tone = toneAt(own, one, starX, starY, sideX * aside + sideY * ends, sideY * aside - sideX * ends, Math.sqrt(Math.max(0, front * front - ends * ends)));
        inkIn(star, one, own, tone, apart);
        if (isStray) stray(star, state, seconds);
        hide(star, mark);
      }
    }

    for (const part of forms.values()) {
      if (!part.isUp) {
        gone(part);
        continue;
      }
      const { form, matrix, light: own, state, mark, first, places, piece, facing } = part;
      const apart = spacing(part.now, part.count);
      const grown = Math.max(1e-6, Math.sqrt(Math.abs(matrix.a * matrix.d - matrix.b * matrix.c)));
      const isStray = (state.shown ?? 1) < 1 || (state.blown ?? 0) > 0 || (state.loose ?? 0) > 0;
      for (let index = 0; index < part.count; index += 1) {
        const star = first + index;
        const [atX, atY] = [places[index * 2] ?? 0, places[index * 2 + 1] ?? 0];
        const starX = matrix.a * atX + matrix.c * atY + matrix.e;
        const starY = matrix.b * atX + matrix.d * atY + matrix.f;
        x[star] = starX;
        y[star] = starY;
        const cloth = form.pieces[piece[index] ?? 0]?.cloth;
        if (cloth === undefined) continue;
        const [turnX, turnY] = [facing[index * 2] ?? 0, facing[index * 2 + 1] ?? 0];
        const faceX = (matrix.a * turnX + matrix.c * turnY) / grown;
        const faceY = (matrix.b * turnX + matrix.d * turnY) / grown;
        const tone = toneAt(own, cloth, starX, starY, faceX, faceY, Math.sqrt(Math.max(0, 1 - faceX * faceX - faceY * faceY)));
        inkIn(star, cloth, own, tone, apart);
        if (isStray) stray(star, state, seconds);
        hide(star, mark);
      }
    }

    for (const part of lines.values()) {
      if (!part.isUp) {
        gone(part);
        continue;
      }
      const { curve, lengths, stroke, grown, mark, first, count: own } = part;
      const { from = 0, until = 1, shown = 1 } = stroke;
      const total = lengths.at(-1) ?? 0;
      let span = 0;
      for (let index = 0; index < own; index += 1) {
        const star = first + index;
        const share = own === 1 ? 0 : index / (own - 1);
        const wanted = clamp(share, from, Math.max(from, until)) * total;
        while (span < curve.length - 2 && (lengths[span + 1] ?? 0) < wanted) span += 1;
        const [start, end] = [curve[span], curve[span + 1] ?? curve[span]];
        if (start === undefined || end === undefined) continue;
        const base = lengths[span] ?? 0;
        const long = Math.max(1e-6, (lengths[span + 1] ?? base) - base);
        x[star] = mix(start.x, end.x, clamp((wanted - base) / long));
        y[star] = mix(start.y, end.y, clamp((wanted - base) / long));
        size[star] = until <= from || share > until + 1e-3 || share < from - 1e-3 ? 0 : stroke.size * grown;
        ink[star] = inkIndex[stroke.ink];
        if (shown < 1) stray(star, { shown }, seconds);
        hide(star, mark);
      }
    }

    for (const part of specks.values()) {
      if (!part.isUp) {
        gone(part);
        continue;
      }
      const { each: speckOf, camera: seen, mark, first, count: own } = part;
      const grown = Math.hypot(seen.a, seen.b);
      for (let index = 0; index < own; index += 1) {
        const star = first + index;
        const speck = speckOf(index);
        if (speck === null) {
          size[star] = 0;
          continue;
        }
        const place = seenFrom(seen, speck);
        x[star] = place.x;
        y[star] = place.y;
        size[star] = Math.max(0, speck.size) * grown;
        ink[star] = inkIndex[speck.ink];
        hide(star, mark);
      }
    }
    for (const part of parts) if (part.isUp) goOut(part);
  };

  const shares = parts.map(({ id, first, count: own }): Share => ({ id, first, count: own }));
  const over = single[0]?.first ?? count;
  // It begins in the middle of everything else that changes with the line, so its first moment is drawn by then.
  yield;
  at(0);
  return { scene, count, shares, over, x, y, size, ink, homeX, homeY, at };
}
