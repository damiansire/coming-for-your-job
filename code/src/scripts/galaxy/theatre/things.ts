// Things that show up in more than one scene, and the marks something leaves in the air when it happens.

import type { Ink } from '../print';
import type { Point } from '../shapes';
import { CANARY, ORANGE } from './cast';
import type { Cloth, Form, Pen, State } from './pen';
import { box, disc, from } from './props';
import { clamp, ease, mix, thrown } from './time';

// ---------- What is left in the air ----------

/** A ring that opens from where something happened. */
export function ring(pen: Pen, id: string, at: Point, life: number, reach: number, ink: Ink = 'paper', count = 44): void {
  pen.specks(id, count, (index) => {
    if (life <= 0 || life >= 1) return null;
    const place = from(at, (index / count) * 360 + life * 24, reach * thrown(life, 0, 1));
    return { ...place, size: mix(3.6, 0.5, life), ink };
  });
}

/** The four points of something that shines for a moment. */
export function glint(pen: Pen, id: string, at: Point, size: number, ink: Ink = 'paper', turn = 0): void {
  pen.specks(id, 21, (index) => {
    if (size <= 0.02) return null;
    if (index === 0) return { ...at, size: 5 * size, ink };
    const far = Math.ceil(index / 4);
    return { ...from(at, turn + (index % 4) * 90, far * 8.4 * size), size: 4.2 * size * (1 - far / 6.4), ink };
  });
}

/** Bits that jump from a blow, each one its own way, and fall. */
export function burst(pen: Pen, id: string, at: Point, life: number, reach: number, inks: readonly Ink[] = ['paper', 'canary'], count = 22): void {
  pen.specks(id, count, (index) => {
    if (life <= 0 || life >= 1) return null;
    const roll = Math.abs(Math.sin(index * 12.9898) * 43758.5453) % 1;
    const place = from(at, (index / count) * 360 + roll * 14, reach * mix(0.55, 1, roll) * thrown(life, 0, 1));
    return { x: place.x, y: place.y + life * life * reach * 0.34, size: mix(2, 4.2, roll) * (1 - ease(life, 0.45, 1)), ink: inks[index % inks.length] ?? 'paper' };
  });
}

// ---------- Paper and time ----------

/** One sheet, upright, with its middle at the origin. */
export const SHEET_OF_PAPER: Form = {
  box: { left: -50, top: -64, width: 100, height: 128 },
  pieces: [{ d: box(-48, -62, 96, 124, 5), cloth: { lit: 'paper', base: 'paper', shade: 'pale', flat: 0.72 }, round: 0 }]
};

const CLOCK: Form = {
  box: { left: -42, top: -42, width: 84, height: 84 },
  pieces: [
    { d: disc(0, 0, 40), cloth: ORANGE, round: 7 },
    { d: disc(0, 0, 32), cloth: { lit: 'paper', base: 'paper', shade: 'pale', flat: 0.8 }, round: 0 }
  ]
};

/** A clock on the wall, after this many hours. */
export function clock(pen: Pen, id: string, at: Point, size: number, hours: number, state: State = {}): void {
  pen.form(`${id}.face`, CLOCK, { ...at, size }, state);
  const shown = (state.shown ?? 1) > 0.7 ? 1 : 0;
  pen.line(`${id}.minutes`, [at, from(at, hours * 360 - 90, 25 * size)], { ink: 'over', size: 2.2 * size * shown, apart: 3.6 * size });
  pen.line(`${id}.hours`, [at, from(at, hours * 30 - 90, 16 * size)], { ink: 'over', size: 2.9 * size * shown, apart: 4 * size });
}

// ---------- Outside ----------

const LEAVES: Cloth = { lit: 'paper', base: 'canary', shade: 'pale', least: 0.3 };
export const CROWN: Form = {
  box: { left: -92, top: -84, width: 184, height: 150 },
  pieces: [
    { d: disc(-44, 14, 44), cloth: LEAVES },
    { d: disc(46, 12, 42), cloth: LEAVES },
    { d: disc(4, 20, 42), cloth: LEAVES },
    { d: disc(-16, -26, 48), cloth: LEAVES },
    { d: disc(30, -28, 42), cloth: LEAVES }
  ]
};

export const SUN: Form = {
  box: { left: -44, top: -44, width: 88, height: 88 },
  pieces: [{ d: disc(0, 0, 42), cloth: { lit: 'paper', base: 'canary', shade: 'canary', flat: 0.74 }, round: 0 }]
};

/** The rays of something that gives light, going round. */
export function rays(pen: Pen, id: string, at: Point, from0: number, to: number, seconds: number, shown = 1, count = 12): void {
  const each = 5;
  pen.specks(id, count * each, (index) => {
    if (shown <= 0) return null;
    const ray = Math.floor(index / each);
    const along = (index % each) / (each - 1);
    const long = ray % 2 === 0 ? 1 : 0.6;
    return { ...from(at, (ray / count) * 360 + seconds * 7, mix(from0, mix(from0, to, long * shown), along)), size: mix(3.2, 1, along) * shown, ink: 'canary' };
  });
}

/** A plant in a pot. Its leaves go after what carries it. */
export function plant(pen: Pen, id: string, { x, y }: Point, size: number, bends: number, state: State = {}): void {
  [-1, 0, 1].forEach((side) => {
    const tip = { x: x + (side * 24 + bends * 16) * size, y: y - (side === 0 ? 62 : 44) * size };
    pen.ribbon(`${id}.leaf-${side + 1}`, [{ x, y: y - 4 * size }, { x: x + (side * 9 + bends * 4) * size, y: y - 26 * size }, tip], (along) => size * (2.4 + 7 * Math.sin(Math.PI * clamp(along * 1.05))), LEAVES, state, { pieces: 7 });
  });
  pen.ribbon(`${id}.pot`, [{ x, y: y - 6 * size }, { x, y: y + 16 * size }], (along) => size * mix(15, 10, along), ORANGE, state, { cut: true, pieces: 3 });
}

// ---------- Boxes ----------

/** A box with its flap line, seen from the front. */
export const CRATE: Form = {
  box: { left: -46, top: -32, width: 92, height: 64 },
  pieces: [
    { d: box(-44, -30, 88, 60, 5), cloth: CANARY, round: 9 },
    { d: box(-9, -30, 18, 26, 2), cloth: ORANGE, round: 0 }
  ]
};

// ---------- Letters, written by hand ----------

type Strokes = readonly (readonly (readonly [x: number, y: number])[])[];
/** Each letter in a square whose side is the height of an x, with the line it stands on at 0. */
const LETTERS: Readonly<Record<string, Strokes>> = {
  c: [[[0.62, -0.82], [0.32, -1], [0.05, -0.72], [0.04, -0.3], [0.3, 0], [0.64, -0.16]]],
  e: [[[0.08, -0.52], [0.62, -0.54], [0.56, -0.88], [0.3, -1], [0.06, -0.74], [0.05, -0.28], [0.3, 0], [0.64, -0.14]]],
  f: [[[0.56, -1.5], [0.36, -1.62], [0.24, -1.4], [0.24, 0]], [[0.02, -0.96], [0.5, -0.96]]],
  i: [[[0.14, -1], [0.14, -0.12], [0.26, 0]], [[0.14, -1.42], [0.15, -1.41]]],
  m: [[[0.04, -1], [0.05, 0]], [[0.05, -0.7], [0.24, -1], [0.4, -0.8], [0.4, 0]], [[0.4, -0.7], [0.6, -1], [0.78, -0.8], [0.78, 0]]],
  o: [[[0.34, -1], [0.05, -0.74], [0.05, -0.26], [0.34, 0], [0.63, -0.26], [0.63, -0.74], [0.34, -1]]],
  p: [[[0.06, -1], [0.06, 0.52]], [[0.06, -0.76], [0.32, -1], [0.6, -0.74], [0.6, -0.26], [0.32, 0], [0.06, -0.22]]],
  r: [[[0.08, -1], [0.08, 0]], [[0.08, -0.66], [0.26, -0.96], [0.5, -0.94]]],
  t: [[[0.24, -1.42], [0.24, -0.16], [0.44, 0]], [[0.02, -0.98], [0.5, -0.98]]],
  x: [[[0.04, -1], [0.6, 0]], [[0.6, -1], [0.04, 0]]],
  '2': [[[0.06, -1.08], [0.32, -1.36], [0.58, -1.08], [0.4, -0.6], [0.05, 0], [0.64, 0]]]
};
const wideOf = (letter: string): number => (letter === 'm' ? 1.02 : letter === 'i' ? 0.44 : letter === 'f' || letter === 't' || letter === 'r' ? 0.66 : 0.86);
export const longOf = (text: string): number => Array.from(text).reduce((sum, letter) => sum + wideOf(letter), 0);

/** Writes a word, up to a share of it, from the left end of its line. */
export function word(pen: Pen, id: string, text: string, { x, y }: Point, high: number, ink: Ink, until: number, weight = 0.1): void {
  const letters = Array.from(text);
  let out = 0;
  letters.forEach((letter, index) => {
    const strokes = LETTERS[letter] ?? [];
    strokes.forEach((stroke, part) => {
      const goes = clamp(until * letters.length - index) * strokes.length - part;
      pen.line(`${id}-${index}-${part}`, stroke.map(([over, down]) => ({ x: x + (out + over) * high, y: y + down * high })), { ink, size: high * weight, apart: high * 0.18, until: clamp(goes), shown: goes <= 0 ? 0 : 1 });
    });
    out += wideOf(letter);
  });
}

// ---------- The ball somebody draws until it moves ----------

const BALL = 25;
const BALL_FORM: Form = { box: { left: -BALL - 1, top: -BALL - 1, width: BALL * 2 + 2, height: BALL * 2 + 2 }, pieces: [{ d: disc(0, 0, BALL), cloth: { lit: 'paper', base: 'orange', shade: 'red', gain: 1.15, least: 0.4 } }] };

/** The ball with its two eyes, this flat from hitting something and looking this way. */
export function ball(pen: Pen, id: string, at: Point, size: number, flat = 0, look: Point = { x: 0, y: 0 }, open = 1, state: State = {}): void {
  const eye = (state.shown ?? 1) > 0.6 ? 3.3 * size * mix(0.4, 1, open) : 0;
  pen.form(id, BALL_FORM, { ...at, size: Math.max(0.01, size), squash: 1 + flat * 0.7 }, state);
  for (const side of [-1, 1]) pen.dot(`${id}.eye-${side}`, at.x + (look.x * 9 + side * 6) * size, at.y + (look.y * 6 - 4) * size, eye, 'over');
}

/** The question everybody in a hurry asks, as the mark at its end. */
export function question(pen: Pen, id: string, { x, y }: Point, high: number, until: number, ink: Ink = 'orange'): void {
  const hook: readonly Point[] = [[-0.26, -0.72], [-0.16, -0.96], [0.08, -1], [0.27, -0.8], [0.2, -0.56], [0.02, -0.42], [0, -0.22]].map(([over = 0, down = 0]) => ({ x: x + over * high, y: y + down * high }));
  pen.line(`${id}.hook`, hook, { ink, size: until > 0 ? high * 0.075 : 0, apart: high * 0.12, until: clamp(until * 1.2) });
  pen.dot(`${id}.dot`, x, y, until > 0.85 ? high * 0.085 : 0, ink);
}
