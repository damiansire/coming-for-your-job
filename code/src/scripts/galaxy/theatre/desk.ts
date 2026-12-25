// The ground everybody stands on, and the desk where he works. Several scenes happen at the same desk, so what changes from
// one to the next is who does it.

import type { Point } from '../shapes';
import { breath, ORANGE, PALE, PAPER, type Body, type Stance } from './cast';
import type { Pen, Veil } from './pen';
import { bar, CODE_LINES } from './props';
import { clamp, ease } from './time';

export const FLOOR = 414;

/** The ground, as rows of small stars that get lost far from the middle. */
export function floor(pen: Pen, id: string, y: number, middle: number, wide: number, shown = 1): void {
  pen.specks(id, 150, (index) => {
    const row = index % 3;
    const along = ((Math.floor(index / 3) + (row % 2) * 0.5) / 50 - 0.5) * 2;
    const lost = 1 - Math.abs(along) ** 1.6;
    return { x: middle + along * wide * (1 + row * 0.05), y: y + row * 7, size: Math.max(0, lost * (1.5 - row * 0.34)) * shown, ink: 'pale' };
  });
}

/** Whoever is behind a table is not seen under it: what this draws ends where the table is. The veil there was comes back after. */
export function behind(pen: Pen, y: number, draw: () => void, veil: Veil | null = null): void {
  // The edge of something this big is a straight line.
  pen.veil({ at: { x: 330, y: y - 20000 }, wide: 20000, tall: 20000, soft: 0.0003 });
  draw();
  pen.veil(veil);
}

// ---------- The desk ----------

export const DESK_Y = 300;
/** Where the hands go to type. */
export const KEYS: Point = { x: 318, y: DESK_Y - 8 };

/** The desk and the chair, seen from the side. */
export function office(pen: Pen, seat: number): void {
  bar(pen, 'desk.leg-a', { x: 176, y: DESK_Y + 8 }, { x: 160, y: FLOOR }, 6, ORANGE);
  bar(pen, 'desk.leg-b', { x: 404, y: DESK_Y + 8 }, { x: 416, y: FLOOR }, 6, ORANGE);
  pen.ribbon('desk', [{ x: 132, y: DESK_Y + 4 }, { x: 440, y: DESK_Y + 4 }], 9, ORANGE, {}, { pieces: 8 });
  chair(pen, 'chair', seat);
}

/** A chair on wheels, for whoever faces left. Less than 1 is that chair turning away from there. */
export function chair(pen: Pen, id: string, seat: number, faces = 1): void {
  const at = (out: number, y: number): Point => ({ x: seat + 6 + (out - 6) * faces, y });
  pen.ribbon(`${id}.back`, [at(48, 214), at(54, 262), at(46, 306)], 8 + 14 * (1 - faces), PAPER, {}, { pieces: 6 });
  pen.ribbon(`${id}.seat`, [{ x: at(-38, 0).x - 12 * (1 - faces), y: 318 }, { x: at(46, 0).x + 12 * (1 - faces), y: 318 }], 9, PAPER, {}, { pieces: 6 });
  bar(pen, `${id}.post`, { x: seat + 6, y: 326 }, { x: seat + 6, y: 388 }, 4.5, PALE);
  pen.ribbon(`${id}.foot`, [{ x: seat - 32, y: 404 }, { x: seat + 6, y: 390 }, { x: seat + 44, y: 404 }], 4.5, PALE, {}, { pieces: 8 });
}

/** Lines of code that go up from the screen, one after another. */
export function codeUp(pen: Pen, origin: Point, count: number, at: (index: number) => number): void {
  for (let index = 0; index < count; index += 1) {
    const line = CODE_LINES[index % CODE_LINES.length] ?? CODE_LINES[0];
    const life = at(index);
    const grown = clamp(life / 0.22);
    const y = origin.y - 26 - life * 178;
    const x = origin.x - 84 + line.indent * 20;
    pen.line(`code-${index}`, [{ x, y }, { x: x + line.long, y }], { ink: line.ink, size: 3 * (1 - ease(life, 0.72, 1)), apart: 5.4, until: life <= 0 ? 0 : grown });
  }
}

/** On that chair, facing the screen. */
export const sitting = (seat: number, t: number, more: Partial<Stance>): Stance => ({
  at: { x: seat, y: 300 },
  size: 1.22,
  turn: -0.62,
  nearFoot: { x: seat - 64, y: FLOOR - 13, bend: { x: -1, y: -0.6 } },
  farFoot: { x: seat - 44, y: FLOOR - 13, bend: { x: -1, y: -0.6 } },
  ...more,
  hunch: (more.hunch ?? 0) + breath(t) * 0.02
});

/** Draws somebody on the chair, with what is on the desk between their arms. */
export const seatedAt = (him: Body, between: () => void): void => {
  him.farLeg();
  him.nearLeg();
  him.farArm();
  him.torso();
  him.head();
  between();
  him.nearArm();
};
