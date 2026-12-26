// His mom, who made an app on a Sunday. She did not need anybody, and that is what he cannot get over.

import type { Point } from '../shapes';
import { blink, body, breath, CANARY, HIM, MOM, ORANGE, PALE, PAPER, RED, SKIN } from './cast';
import { DESK_Y, floor, FLOOR, office, seatedAt, sitting } from './desk';
import { standing } from './gait';
import { cue } from './heard';
import type { Cloth, Form, Pen, Scene } from './pen';
import { bar, box, disc, sideLaptop } from './props';
import { CRATE } from './things';
import { clamp, ease, mix, settle, steady, sway, swell, through } from './time';
import { TABLECLOTH } from './wants';

// ---------- What she made: whatever anybody in the neighbourhood needs goes there by itself ----------

const DOOR: Cloth = { lit: 'over', base: 'over', shade: 'over' };
const house = (walls: Cloth, roof: Cloth): Form => ({
  box: { left: -26, top: -50, width: 52, height: 54 },
  pieces: [
    { d: box(-17, -28, 34, 30), cloth: walls, round: 5 },
    { d: 'M-25 -25 L0 -48 L25 -25Z', cloth: roof, round: 5 },
    { d: box(-5, -14, 10, 16), cloth: DOOR, round: 0 }
  ],
  fine: 1.4
});
const HOUSES = [
  { x: -112, form: house(PAPER, RED) },
  { x: -57, form: house(CANARY, ORANGE) },
  { x: 0, form: house(PAPER, ORANGE) },
  { x: 56, form: house(PALE, RED) },
  { x: 112, form: house(PAPER, CANARY) }
] as const;
/** From which house to which, one after another and then again. */
const ORDERS = [[0, 2], [4, 1], [2, 3], [1, 4]] as const;
/** When the first one leaves, how long after it the next one does, and how long each one takes. */
const LEAVES = { first: 1.15, apart: 0.42, takes: 0.8 } as const;

/** The whole of it, over this place and this big, some seconds after it is up. */
function village(pen: Pen, id: string, at: Point, size: number, t: number): void {
  const on = (x: number, y: number): Point => ({ x: at.x + x * size, y: at.y + y * size });
  pen.ribbon(`${id}.ground`, [on(-146, 7), on(0, 11), on(146, 7)], (along) => size * 9 * Math.sin(Math.PI * clamp(along, 0.06, 0.94)) ** 0.5, PALE, {}, { pieces: 8 });
  const round = LEAVES.apart * ORDERS.length + LEAVES.takes;
  const trips = ORDERS.map(([from, to], order) => {
    const since = t - LEAVES.first - order * LEAVES.apart;
    return { from: HOUSES[from].x, to: HOUSES[to].x, house: to, gone: since < 0 ? 0 : (since % round) / LEAVES.takes };
  });
  HOUSES.forEach(({ x, form }, index) => {
    // It gives a hop when something gets there.
    const hop = Math.max(0, ...trips.map(({ house: to, gone }) => (to === index ? swell(gone, 0.96, 1.08, 1.4) : 0)));
    const grown = settle(t, 0.25 + index * 0.1, 0.7 + index * 0.1, 2);
    pen.form(`${id}.house-${index}`, form, { ...on(x, -hop * 9), size: Math.max(0.01, size * 1.12 * grown) });
  });
  trips.forEach(({ from, to, gone }, order) => {
    const along = clamp(gone);
    const flies = on(mix(from, to, along), -34 - Math.sin(along * Math.PI) * 62);
    pen.form(`${id}.order-${order}`, CRATE, { ...flies, size: 0.36 * size }, { shown: gone > 0 && gone < 1 ? clamp(Math.min(along, 1 - along) * 8) : 0 });
  });
}

// ---------- Sunday, in her kitchen ----------

const launching: Scene = {
  lasts: 5.4,
  told: 3.1,
  best: 2.3,
  heard: [cue(0, 'keys', { take: 1 }), cue(1.75, 'note', { take: 7 }), cue(1.84, 'note', { take: 9 })],
  draw(pen, t) {
    const seat = 482;
    const works = 1 - ease(t, 1.45, 1.7);
    const tap = (phase: number): number => Math.max(0, sway(t, 5.6, phase)) * works;
    const cheers = settle(t, 1.65, 2.1, 1.8) * (1 - ease(t, 3.4, 4));
    const bounce = Math.max(0, sway(t, 1.9)) * cheers * 6;
    pen.light({ at: { x: 250, y: 120 }, reach: 520, near: 0.6, rest: 0.36 });
    floor(pen, 'floor', FLOOR + 6, 330, 280);
    // A kitchen chair, and the table where they all eat.
    pen.ribbon('chair.back', [{ x: seat + 50, y: 196 }, { x: seat + 46, y: 318 }], 6, ORANGE, {}, { pieces: 5 });
    pen.ribbon('chair.seat', [{ x: seat - 34, y: 318 }, { x: seat + 48, y: 318 }], 7, ORANGE, {}, { pieces: 5 });
    bar(pen, 'chair.leg-a', { x: seat - 26, y: 324 }, { x: seat - 32, y: FLOOR }, 4.4, ORANGE);
    bar(pen, 'chair.leg-b', { x: seat + 44, y: 324 }, { x: seat + 52, y: FLOOR }, 4.4, ORANGE);
    bar(pen, 'table.leg-a', { x: 146, y: 330 }, { x: 140, y: FLOOR }, 6, PAPER);
    bar(pen, 'table.leg-b', { x: 404, y: 330 }, { x: 410, y: FLOOR }, 6, PAPER);
    const her = body(
      pen,
      'mom',
      sitting(seat, t, {
        at: { x: seat, y: 300 - bounce },
        lean: mix(11, -5, cheers),
        hunch: 0.26 * (1 - cheers),
        head: { turn: -0.58, nod: mix(5, -9, cheers), tilt: sway(t, 2.8) * 1.4 * works + 5 * cheers },
        face: { eyes: mix(blink(t, 3), 0.08, ease(cheers, 0.6, 1)), look: { x: -0.6, y: mix(0.4, -0.5, ease(t, 1.1, 1.5)) }, raise: 0.5, smile: mix(0.6, 1, cheers), mouth: 0.8 * cheers },
        near: { x: mix(338, seat + 82, cheers), y: mix(DESK_Y - 24 - tap(0) * 10, 128 - bounce * 2, cheers), bend: { x: 0.6, y: 1 }, turn: 18 * (1 - cheers) },
        far: { x: mix(310, seat - 116, cheers), y: mix(DESK_Y - 24 - tap(0.5) * 10, 138 - bounce * 2, cheers), bend: { x: -0.4, y: 1 }, turn: 18 * (1 - cheers) }
      }),
      MOM
    );
    const cloth = (): void => pen.ribbon('cloth', [{ x: 122, y: 318 }, { x: 430, y: 318 }], 17, TABLECLOTH, {}, { cut: true, pieces: 6 });
    seatedAt(her, () => {
      cloth();
      sideLaptop(pen, 'laptop', { x: 268, y: DESK_Y - 6 }, 1, 1.12);
    });
    // It comes out of the screen, and stays up there working.
    const up = settle(t, 0.15, 0.8, 1.2);
    village(pen, 'town', { x: mix(268, 208, up), y: mix(250, 166 + sway(t, 0.24) * 3, up) }, mix(0.1, 1.14, up), t);
  }
};

// ---------- His phone has nothing to say about it, on either side ----------

const GLASS: Cloth = { lit: 'pale', base: 'pale', shade: 'pale', flat: 0.8 };
const FACE_UP: Form = {
  box: { left: -24, top: -44, width: 48, height: 88 },
  pieces: [
    { d: box(-23, -43, 46, 86, 9), cloth: PAPER, round: 4 },
    { d: box(-18, -36, 36, 70, 4), cloth: GLASS, round: 0 }
  ],
  fine: 1.4
};
const FACE_DOWN: Form = {
  box: FACE_UP.box,
  pieces: [
    { d: box(-23, -43, 46, 86, 9), cloth: RED, round: 6 },
    { d: disc(-11, -30, 5.4), cloth: DOOR, round: 0 }
  ],
  fine: 1.4
};

const unrung: Scene = {
  lasts: 4,
  told: 2.4,
  best: 1.9,
  heard: [cue(0.55, 'tap', { take: 1 })],
  draw(pen, t) {
    pen.light({ at: { x: 0.1, y: -0.9 }, near: 0.7, rest: 0.34 });
    const comes = ease(t, 0, 0.4);
    const presses = swell(t, 0.42, 0.55, 0.75);
    // Nothing on the front of it. So he looks at the back.
    const over = Math.cos(Math.PI * steady(ease(t, 1.15, 1.65), 0, 1));
    const wide = Math.max(0.04, Math.abs(over));
    const closer = ease(t, 1.7, 2.1);
    const size = 1.32;
    const legs = standing(338, FLOOR, size, 16, -1);
    floor(pen, 'floor', FLOOR + 6, 330, 170);
    const phone: Point = { x: 288, y: mix(276, 238, comes) - closer * 8 };
    const him = body(
      pen,
      'him',
      {
        ...legs,
        size,
        turn: -0.3,
        lean: mix(3, 8, closer),
        hunch: 0.2,
        head: { turn: -0.42, nod: mix(12, 19, closer) + sway(t, 0.3), tilt: through(t, [0, 0], [0.9, 0], [1.5, -7], [2.3, -9], [3, 5]) },
        face: { eyes: blink(t, 6), look: { x: -0.6, y: 0.9 }, brow: through(t, [0, 0], [0.9, -0.5], [1.7, 0.4], [2.6, -0.9]), raise: through(t, [0, 0.2], [0.9, 0.8], [1.8, 0.1], [2.6, 0.6]), smile: through(t, [0, 0.1], [1, -0.3], [2.4, -0.6]) },
        near: { x: phone.x + 34, y: phone.y + 26, bend: { x: 0.6, y: 1 }, turn: -10 },
        far: { x: phone.x - 22 + presses * 12, y: phone.y + 44 - presses * 34, bend: { x: -0.6, y: 1 }, turn: 20 }
      },
      HIM
    );
    him.legs();
    him.farArm();
    him.torso();
    him.head();
    pen.form('phone', FACE_UP, { ...phone, size: over > 0 ? 1.12 * Math.sqrt(wide) : 0.001, squash: wide, turn: 5 });
    pen.form('phone.back', FACE_DOWN, { ...phone, size: over > 0 ? 0.001 : 1.12 * Math.sqrt(wide), squash: wide, turn: 5 });
    him.nearArm();
  }
};

// ---------- Another day, she did call ----------

const shushing: Scene = {
  lasts: 5,
  told: 2.8,
  best: 1.7,
  heard: [cue(0, 'keys', { take: 0 })],
  draw(pen, t) {
    const waits = settle(t, 1, 1.35, 1.6) * (1 - ease(t, 2.6, 3.1));
    const goes = ease(t, 2, 2.9);
    pen.light({ at: { x: 330, y: -20 }, reach: 660, near: 0.6, rest: 0.34 });
    // She is far away, with what she made in her hand to show him.
    pen.view({ at: { x: -46, y: 196 }, zoom: 0.72 });
    const size = 1.16;
    const legs = standing(330, FLOOR, size, 15, -1);
    const gives = 1 - ease(t, 1.5, 2.1);
    const mom = body(
      pen,
      'mom',
      {
        ...legs,
        size,
        turn: -0.4,
        lean: 2,
        head: { turn: -0.44, nod: mix(8, -3, gives), tilt: 7 + sway(t, 0.4) * 2 },
        face: { eyes: Math.min(blink(t, 5), 1), look: { x: -0.7, y: mix(0.7, 0, gives) }, raise: 0.6 * gives, smile: mix(0.25, 0.95, gives), mouth: 0.5 * Math.max(0, sway(t, 2.7)) * gives },
        near: { x: legs.at.x + 40, y: legs.at.y - 118 + (1 - gives) * 34, bend: { x: 1, y: 0.6 }, turn: -20 },
        far: { x: legs.at.x - 74, y: legs.at.y - 36 + (1 - gives) * 22, bend: { x: -0.2, y: 1 }, turn: -10 }
      },
      MOM,
      { shown: 1 - goes }
    );
    mom.all();
    pen.ribbon('hers', [{ x: mom.near.hand.x - 5, y: mom.near.hand.y - 22 }, { x: mom.near.hand.x + 1, y: mom.near.hand.y + 12 }], 6, PAPER, { shown: 1 - goes }, { pieces: 3 });
    village(pen, 'town', { x: mom.far.hand.x - 8, y: mom.far.hand.y - 20 }, 0.54 * gives, 1.2 + t);
    // Him, with his back to her and both hands full.
    pen.view({ at: { x: 356, y: 224 }, zoom: 0.94 });
    floor(pen, 'floor', FLOOR + 6, 330, 250);
    const seat = 410;
    office(pen, seat);
    const slows = 1 - 0.75 * ease(t, 3.3, 4);
    const tap = (phase: number): number => Math.max(0, sway(t, 5.2, phase)) * slows;
    const typesWith = { near: { x: 316, y: DESK_Y - 26 - tap(0) * 9 }, far: { x: 292, y: DESK_Y - 26 - tap(0.5) * 9 } };
    const him = body(
      pen,
      'him',
      sitting(seat, t, {
        lean: 13,
        hunch: 0.34,
        head: { turn: -0.6, nod: 6, tilt: 13 + breath(t) },
        face: { eyes: blink(t, 4), look: { x: -0.7, y: 0.3 }, brow: 0.1, raise: 0.5 * waits, smile: 0.05, mouth: 0.4 * swell(t, 1.2, 1.4, 1.8) },
        near: { x: mix(typesWith.near.x, seat + 62, waits), y: mix(typesWith.near.y, 148, waits), bend: { x: 0.9, y: 1 }, turn: 14 * (1 - waits) },
        far: { ...typesWith.far, turn: 16 }
      }),
      HIM
    );
    seatedAt(him, () => {
      sideLaptop(pen, 'laptop', { x: 218, y: DESK_Y - 10 }, 1, 1.12);
      // Between his ear and his shoulder, so as not to stop.
      pen.ribbon('his', [{ x: him.headAt.x + him.headR * 0.62, y: him.headAt.y - him.headR * 0.12 }, { x: him.near.shoulder.x - 2, y: him.near.shoulder.y - 12 }], 7, RED, {}, { pieces: 3 });
    });
    const tip = him.near.hand;
    pen.ribbon('finger', [{ x: tip.x + 3, y: tip.y - 12 }, { x: tip.x + 5, y: tip.y - 36 }], 4.6, SKIN, { shown: ease(waits, 0.6, 0.95) }, { pieces: 3, fine: 1.4 });
  }
};

export const MOTHER = { launching, unrung, shushing };
