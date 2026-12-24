// What he has won: he has never done this much. Everything here goes up, and he does it with his hands.

import type { Point } from '../shapes';
import { blink, body, breath, CANARY, DARK, HIM, ORANGE, PALE, PAPER, RED, STANDING } from './cast';
import { DESK_Y, floor, FLOOR, office, sitting } from './desk';
import { planted, standing, walking } from './gait';
import type { Cloth, Form, Pattern, Pen, Scene } from './pen';
import { between, box, disc, hand, herHand, onHand, sideLaptop, tipOf } from './props';
import { burst, clock, glint, longOf, ring, SHEET_OF_PAPER, word } from './things';
import { clamp, ease, hashed, mix, settle, sway, swell, through, thrown } from './time';

// ---------- He has never done this much: he climbs on what he makes ----------

const STEP = 42;
const flat = (ink: 'paper' | 'over' | 'orange' | 'canary' | 'pale', much = 0.8): Cloth => ({ lit: ink, base: ink, shade: ink, flat: much });
const block = (cloth: Cloth, mark: Cloth, d: string): Form => ({
  box: { left: -74, top: -STEP / 2, width: 148, height: STEP },
  pieces: [
    { d: box(-72, -STEP / 2 + 1, 144, STEP - 2, 6), cloth, round: 9 },
    { d, cloth: mark, round: 0 }
  ]
});
const BLOCKS = [
  block(ORANGE, flat('paper'), 'M-9 -12 L13 0 L-9 12Z'),
  block(PAPER, flat('orange'), `${box(-24, 0, 11, 13, 1)} ${box(-6, -7, 11, 20, 1)} ${box(12, -14, 11, 27, 1)}`),
  block(CANARY, flat('over', 0), 'M-14 -13 L-26 0 L-14 13 L-9 9 L-17 0 L-9 -9Z M14 -13 L26 0 L14 13 L9 9 L17 0 L9 -9Z')
] as const;
const COMES = [0.08, 0.72, 1.36] as const;

const proud: Scene = {
  lasts: 4.2,
  told: 2.7,
  best: 2.3,
  draw(pen, t) {
    const size = 0.92;
    const lands = (index: number): number => (COMES[index] ?? 0) + 0.44;
    const level = COMES.filter((_, index) => t >= lands(index)).length;
    const rising = COMES.findIndex((from0, index) => t >= from0 && t < lands(index));
    const jump = rising < 0 ? 0 : (t - (COMES[rising] ?? 0)) / 0.44;
    const cheers = settle(t, 1.95, 2.35, 1.5);
    const lastHop = clamp((t - 2) / 0.42);
    const air = Math.sin(clamp(jump) * Math.PI);
    const up = air * 34 + jump * STEP + Math.sin(lastHop * Math.PI) * 24;
    const isUp = rising >= 0 || (lastHop > 0 && lastHop < 1);
    const landed = Math.max(...COMES.map((_, index) => swell(t, lands(index) - 0.01, lands(index) + 0.07, lands(index) + 0.3)), swell(t, 2.41, 2.49, 2.74));
    const ready = Math.max(...COMES.map((from0) => swell(t, from0 - 0.14, from0 - 0.02, from0 + 0.08)));
    const ground = FLOOR - level * STEP;
    const squat = landed * 15 + ready * 12;
    pen.light({ at: { x: -0.45, y: -0.8 }, near: 0.66, rest: 0.32 });
    floor(pen, 'floor', FLOOR + 6, 330, 230);
    BLOCKS.forEach((form, index) => {
      const side = index % 2 === 0 ? -1 : 1;
      const comes = thrown(t, COMES[index] ?? 0, (COMES[index] ?? 0) + 0.36);
      const press = landed * (index === level - 1 ? 1 : 0.35);
      pen.form(`block-${index}`, form, { x: 330 + side * (1 - comes) * 470 + (index - 1) * 5, y: FLOOR - (index + 0.5) * STEP + press * 2, turn: side * (1 - comes) * 9, squash: 1 + press * 0.06 });
    });
    const feet = planted(330, ground - (isUp ? up + 6 * air : 0), size, mix(16, 24, cheers));
    const hips: Point = { x: 330, y: ground - STANDING * size - up + squat };
    const fists = (side: number): Point => ({ x: 330 + side * mix(36, 60 + sway(t, 2.2) * 4, cheers) * size, y: hips.y - mix(18 + air * 40, 156 + sway(t, 2.2, 0.25) * 4, cheers) * size });
    body(
      pen,
      'him',
      {
        at: hips,
        size,
        turn: 0.08,
        lean: sway(t, 1.1) * 2 * cheers,
        hunch: 0.3 * landed,
        head: { turn: through(t, [0, -0.3], [0.5, -0.1], [0.9, 0.3], [1.5, -0.3], [2, 0]), nod: mix(6, -12, cheers) + landed * 9, tilt: sway(t, 1.1, 0.2) * 4 * cheers },
        face: { eyes: mix(1, 0.14, swell(t, 2.1, 2.4, 3.4)), smile: mix(0.6, 1, cheers), raise: mix(0.3, 0.9, cheers), mouth: 0.8 * cheers, look: { x: 0, y: -0.2 } },
        near: { ...fists(-1), bend: { x: -1, y: 0.5 } },
        far: { ...fists(1), bend: { x: 1, y: 0.5 } },
        ...feet
      },
      HIM
    ).all();
    burst(pen, 'party', { x: 330, y: 150 }, clamp((t - 2) / 1.7), 300, ['canary', 'paper', 'orange'], 46);
    pen.specks('dust', 24, (index) => {
      const which = index % 3;
      const life = clamp((t - lands(which)) / 0.5);
      if (life <= 0 || life >= 1) return null;
      const side = index % 2 === 0 ? 1 : -1;
      return { x: 330 + side * (70 + thrown(life, 0, 1) * (20 + index)), y: FLOOR - (which + 1) * STEP + STEP - 3 - thrown(life, 0, 1) * (index % 5) * 4, size: 3 * (1 - life), ink: 'paper' };
    });
  }
};

// ---------- He animates: what he draws gets up from the paper ----------

const BALL = 25;
/** Where it bounces, and how high it goes on the way there. */
const HOPS = [
  { from: 0.62, until: 1.06, to: { x: 342, y: FLOOR - BALL }, high: 60 },
  { from: 1.06, until: 1.5, to: { x: 458, y: FLOOR - BALL }, high: 150 },
  { from: 1.5, until: 1.92, to: { x: 562, y: FLOOR - BALL }, high: 110 },
  { from: 1.92, until: 2.66, to: { x: 196, y: 176 }, high: 210 }
] as const;
const PAGE: Point = { x: 214, y: 236 };
function ballAt(t: number): Point {
  let start: Point = PAGE;
  for (const { from: from0, until, to, high } of HOPS) {
    if (t < from0) return start;
    if (t < until) {
      const gone = (t - from0) / (until - from0);
      return { x: mix(start.x, to.x, gone), y: mix(start.y, to.y, gone) - Math.sin(gone * Math.PI) * high };
    }
    start = to;
  }
  return start;
}

const animating: Scene = {
  lasts: 4.2,
  told: 3.1,
  best: 1.3,
  draw(pen, t) {
    const size = 1.16;
    const legs = standing(92, FLOOR, size, 16);
    const drawn = ease(t, 0.02, 0.4);
    const wakes = ease(t, 0.4, 0.52);
    const caught = settle(t, 2.66, 3, 1.5);
    const at = ballAt(t);
    const soon = ballAt(t + 0.02);
    const [goesX, goesY] = [(soon.x - at.x) / 0.02, (soon.y - at.y) / 0.02];
    const fast = Math.hypot(goesX, goesY);
    const isFlying = t > 0.62 && t < 2.66;
    // It gets long when it goes fast, and flat when it hits the ground.
    const hit = Math.max(...HOPS.slice(0, 3).map(({ until }) => swell(t, until - 0.035, until, until + 0.11)), swell(t, 0.42, 0.55, 0.64) * 0.8, swell(t, 2.64, 2.7, 2.86));
    const long = isFlying ? clamp(fast / 1500) * 0.42 * clamp(1 - hit * 4) : 0;
    const flat = clamp((hit - 0.25) / 0.75);
    const ready = swell(t, 2.1, 2.5, 2.8);
    pen.light({ at: { x: -0.4, y: -0.8 }, near: 0.66, rest: 0.32 });
    floor(pen, 'floor', FLOOR + 6, 330, 320);
    pen.form('page', SHEET_OF_PAPER, { ...PAGE, x: PAGE.x + 14, size: 1.02, turn: 5 + sway(t, 0.4) + swell(t, 0.55, 0.68, 1.1) * -7 });
    pen.line(
      'drawing',
      Array.from({ length: 13 }, (_, step) => ({ x: PAGE.x + 14 + Math.cos((step / 12) * Math.PI * 2 - 1.2) * (BALL + 1), y: PAGE.y + Math.sin((step / 12) * Math.PI * 2 - 1.2) * (BALL + 1) })),
      { ink: 'over', size: 1.9, apart: 3.6, until: drawn }
    );
    const him = body(
      pen,
      'him',
      {
        ...legs,
        at: { x: legs.at.x + ready * 5, y: legs.at.y + ready * 12 - swell(t, 2.6, 2.8, 3.1) * 6 },
        size,
        turn: 0.5,
        lean: mix(6, -5, ease(t, 0.5, 1)),
        head: { turn: 0.54, nod: clamp((at.y - 230) / 14, -16, 14), tilt: caught * 5 },
        face: { eyes: blink(t, 4), look: { x: 0.8, y: clamp((at.y - 230) / 120, -1, 1) }, smile: mix(0.3, 1, ease(t, 0.5, 0.9)), raise: ease(t, 0.5, 0.8) * 0.9, mouth: 0.5 * swell(t, 0.6, 0.9, 1.6) + 0.6 * caught },
        near: { x: legs.at.x - 40, y: mix(legs.at.y - 4, 210, ready * 0.6) },
        far: { x: mix(PAGE.x - 30 + Math.cos(drawn * 6.28 - 1.2) * 16 * (1 - wakes), 184, ease(t, 1.9, 2.5)), y: mix(PAGE.y + 16 + Math.sin(drawn * 6.28 - 1.2) * 16 * (1 - wakes), 212 + (1 - caught) * 4, ease(t, 1.9, 2.5)), bend: { x: 0.2, y: 1 }, turn: mix(0, -50, ease(t, 1.9, 2.5)) }
      },
      HIM
    );
    him.legs();
    him.torso();
    him.head();
    him.nearArm();
    him.farArm();
    // Where it has just been: that is how it is done.
    pen.specks('before', 22 * 12, (index) => {
      const ghost = Math.floor(index / 12);
      const when = 0.68 + ghost * 0.088;
      const old = t - when;
      if (old < 0.04 || old > 1.05) return null;
      const place = ballAt(when);
      const angle = ((index % 12) / 12) * Math.PI * 2;
      return { x: place.x + Math.cos(angle) * BALL, y: place.y + Math.sin(angle) * BALL, size: 1.7 * (1 - old / 1.05), ink: 'pale' };
    });
    const seat = t > 2.66 ? { x: 196 + 14 * caught, y: 176 + 2 * caught } : at;
    const turn = isFlying ? (Math.atan2(goesY, goesX) * 180) / Math.PI : 0;
    const shown = ease(t, 0.36, 0.5);
    pen.form('ball', BALL_FORM, { x: seat.x + (t < 0.62 ? 14 : 0), y: seat.y + hit * 7, size: Math.max(0.01, shown), pull: flat > 0 ? 0 : turn, squash: 1 + long * 1.1 + flat * 0.7 });
    const gaze = isFlying ? { x: (goesX / Math.max(1, fast)) * 9, y: (goesY / Math.max(1, fast)) * 5 } : { x: t < 0.62 ? 5 : -8, y: 0 };
    const isLooking = shown > 0.8 ? 1 : 0;
    for (const side of [-1, 1]) pen.dot(`ball.eye-${side}`, seat.x + (t < 0.62 ? 14 : 0) + gaze.x + side * 6, seat.y + hit * 8 - 4 + gaze.y, 3.3 * isLooking * (blink(t, 3) > 0.4 ? 1 : 0.4), 'over');
  }
};
const BALL_FORM: Form = { box: { left: -BALL - 1, top: -BALL - 1, width: BALL * 2 + 2, height: BALL * 2 + 2 }, pieces: [{ d: disc(0, 0, BALL), cloth: { lit: 'paper', base: 'orange', shade: 'red', gain: 1.15, least: 0.4 } }] };

// ---------- He looks at the numbers and does it again: he puts his shoulder under the curve ----------

const editing: Scene = {
  lasts: 4.4,
  told: 2.6,
  best: 2.4,
  draw(pen, t) {
    const size = 1.02;
    // It is heavy. It goes up, comes down a bit, and then all the way.
    const lift = through(t, [0, 0], [0.55, 0], [0.95, 0.3], [1.15, 0.22], [1.9, 1.03], [2.15, 1]);
    const strain = swell(t, 0.5, 1.1, 2) * sway(t, 9) * 1.2;
    const his = 452;
    const curve = (x: number): number => {
      const gone = clamp((x - 40) / 590);
      const falls = 84 + 262 * gone ** 0.72;
      const held = ease(x, 250, his - 24) * (1 - 0.18 * ease(x, his + 60, 640));
      return falls - lift * held * 118 - Math.exp(-(((x - his) / 90) ** 2)) * 6 * ease(t, 0.3, 0.6);
    };
    pen.light({ at: { x: -0.3, y: -0.9 }, near: 0.62, rest: 0.32 });
    floor(pen, 'floor', FLOOR + 6, 330, 330);
    for (let index = 0; index < 11; index += 1) {
      const x = 64 + index * 54;
      const top = curve(x) + 18;
      const shown = ease(t, index * 0.03, 0.42 + index * 0.03);
      pen.ribbon(`bar-${index}`, [{ x, y: FLOOR - 4 }, { x, y: mix(FLOOR - 8, top, shown) }], 15, { lit: 'pale', base: 'pale', shade: 'pale', flat: 0.12, least: 0.17 }, {}, { cut: true, pieces: 3, fine: 0.8 });
    }
    pen.ribbon('curve', Array.from({ length: 15 }, (_, step) => ({ x: 40 + step * 42, y: curve(40 + step * 42) })), 9.5, { lit: 'paper', base: 'canary', shade: 'orange', least: 0.34 }, {}, { pieces: 34, fine: 1.2 });
    const hips: Point = { x: his - 2, y: FLOOR - STANDING * size * mix(0.62, 1, clamp(lift)) + 2 };
    const palms = (out: number): Point => ({ x: his + out, y: curve(his + out) + 8 + strain });
    const him = body(
      pen,
      'him',
      {
        at: hips,
        size,
        turn: -0.22,
        lean: mix(8, 0, lift),
        hunch: mix(0.4, 0, lift),
        head: { turn: -0.34, nod: mix(4, -12, lift), tilt: strain * 0.8 },
        face: { eyes: mix(0.5, blink(t, 2), ease(t, 1.7, 2.1)), look: { x: -0.7, y: -0.4 }, brow: mix(0.9, 0, ease(t, 1.7, 2.1)), smile: mix(-0.7, 1, ease(t, 1.7, 2.2)), raise: ease(t, 1.8, 2.2) * 0.6 },
        near: { ...palms(58), bend: { x: 1, y: 0.8 }, turn: 0 },
        far: { ...palms(-58), bend: { x: -1, y: 0.8 }, turn: 0 },
        ...planted(his, FLOOR, size, 25, -1)
      },
      HIM
    );
    him.legs();
    him.torso();
    him.head();
    him.farArm();
    him.nearArm();
    // The ones who watch. At first they leave where it falls.
    pen.specks('people', 20, (index) => {
      const along = (index / 20 + t * 0.13) % 1;
      const x = 46 + along * 580;
      const stays = Math.max(ease(lift, 0.5, 1), 1 - ease(x, 210, 330));
      return { x, y: curve(x) - 18 - Math.abs(sway(t, 1.6, index * 0.37)) * 6 + (1 - stays) * 60, size: 5 * stays * Math.sin(Math.PI * clamp(along * 1.02)) ** 0.3, ink: index % 3 === 0 ? 'orange' : 'paper' };
    });
    glint(pen, 'good', { x: 596, y: curve(596) - 30 }, swell(t, 2.1, 2.35, 3.2) * 1.8, 'paper', t * 20);
  }
};

// ---------- He sends his part, and it becomes part of the whole ----------

const TRUNK = 384;
const TOP = 300;
/** The branch: it leaves the trunk, goes along over it and comes back. */
const branch = (x: number): number => (x < 230 ? mix(TRUNK, TOP, ease(x, 96, 230)) : x < 402 ? TOP : mix(TOP, TRUNK, ease(x, 402, 520)));

const merging: Scene = {
  lasts: 4.2,
  told: 2.7,
  best: 2.35,
  draw(pen, t) {
    const size = 0.92;
    const joins = 2.02;
    const his = through(t, [0, 128], [0.5, 188], [1.42, 338], [1.75, 366]);
    const ahead = 56;
    const grows = 17 + 25 * clamp((his - 128) / 230);
    const rolls = t < 1.42 ? his + ahead : through(t, [1.42, his + ahead], [1.62, 452], [joins, 520]);
    const spark: Point = { x: t > joins ? 520 : rolls, y: branch(rolls) - (t > joins ? 0 : grows + 6) * (1 - ease(t, 1.82, joins)) };
    const glows = ease(t, joins, joins + 0.7);
    const lit = (x: number): boolean => x > 512 && x < 512 + glows * 170;
    const trunk: Pattern = (along) => (lit(-60 + along * 780) ? flat('canary', 0.9) : { lit: 'paper', base: 'pale', shade: 'pale', flat: 0.44 });
    pen.light({ at: spark, reach: 260, near: 0.6, rest: 0.4, ink: 'paper' });
    pen.ribbon('trunk', [{ x: -60, y: TRUNK }, { x: 720, y: TRUNK }], 6.5 + glows * 1.6, trunk, {}, { pieces: 16 });
    pen.ribbon('branch', Array.from({ length: 15 }, (_, step) => ({ x: 96 + step * 30.3, y: branch(96 + step * 30.3) })), 5.6, (along) => (96 + along * 424 < rolls || t > joins ? flat('canary', 0.76) : { lit: 'pale', base: 'pale', shade: 'pale', flat: 0.36 }), {}, { pieces: 24 });
    [40, 96, 292, 404, 520, 612].forEach((x, index) => {
      const passed = index === 2 || index === 3 ? swell(t, index === 2 ? 0.86 : 1.44, index === 2 ? 0.96 : 1.54, 2) : index >= 4 ? swell(t, joins + (index - 4) * 0.32, joins + 0.12 + (index - 4) * 0.32, joins + 1.1) : 0;
      const y = index === 2 || index === 3 ? TOP : TRUNK;
      pen.ribbon(`commit-${index}`, [{ x, y }, { x: x + 0.01, y }], (index === 4 ? 13 + glows * 5 : 12) + passed * 5, passed > 0.1 || (index === 4 && t > joins) ? CANARY : PAPER, {}, { pieces: 3, fine: 1.2 });
    });
    const walk = walking(his, his - 128, 0, size, 1);
    const cheers = settle(t, joins, joins + 0.4, 1.6);
    const still = ease(t, 1.5, 1.8);
    const onIt = (foot: { readonly x: number; readonly y: number; readonly turn?: number }): Point & { readonly turn: number } => ({ x: foot.x, y: foot.y + branch(foot.x) - 6, turn: foot.turn ?? 0 });
    // He stops with a foot at each side of him.
    const rests = (foot: Point & { readonly turn?: number }, aside: number): Point & { readonly turn: number } => {
      const stops = ease(t, 1.5, 1.72);
      const on = onIt({ ...foot, x: mix(foot.x, his + aside * size, stops), y: mix(foot.y, -11 * size, stops) });
      return { ...on, turn: on.turn * (1 - stops) };
    };
    const hop = Math.sin(clamp((t - joins) / 0.45) * Math.PI) * 15;
    const hips: Point = { x: his, y: mix(walk.at.y, -STANDING * size, ease(t, 1.5, 1.72)) + branch(his) - 6 - hop };
    const raise = (foot: Point & { readonly turn: number }): Point & { readonly turn: number } => ({ ...foot, y: foot.y - hop });
    body(
      pen,
      'him',
      {
        at: hips,
        size,
        turn: 0.6,
        lean: mix(34, 2, still),
        hunch: 0.3 * (1 - still),
        head: { turn: 0.62, nod: mix(2, 10, still) * (1 - cheers), tilt: cheers * -4 },
        face: { eyes: blink(t, 5), look: { x: 0.8, y: 0.4 * (1 - cheers) }, brow: 0.5 * (1 - still), smile: mix(0, 1, cheers), raise: cheers, mouth: 0.6 * cheers },
        near: { x: mix(his + ahead - grows * 0.86, his - 26, still), y: mix(branch(his + ahead) - grows * 1.35 - 8, hips.y - 10, still), bend: { x: 0, y: 1 } },
        far: { x: mix(mix(his + ahead - grows * 0.6, his + 40, still), his + 76, cheers), y: mix(mix(branch(his + ahead) - grows * 1.72 - 8, hips.y - 10, still), hips.y - 120 + sway(t, 2.6) * 5 * cheers, cheers), bend: { x: mix(-1, 1, cheers), y: mix(0.7, 0.4, cheers) } },
        nearFoot: raise(rests(walk.nearFoot, -15)),
        farFoot: raise(rests(walk.farFoot, 15))
      },
      HIM
    ).all();
    pen.ribbon('spark', [spark, { x: spark.x + 0.01, y: spark.y }], Math.max(0.5, grows * (1 - ease(t, joins, joins + 0.16))), { lit: 'paper', base: 'canary', shade: 'orange', gain: 1.3, least: 0.4 }, {}, { pieces: 3, fine: 1.4 });
    ring(pen, 'joined-a', { x: 520, y: TRUNK }, clamp((t - joins) / 0.9), 170, 'paper', 56);
    ring(pen, 'joined-b', { x: 520, y: TRUNK }, clamp((t - joins - 0.16) / 1), 240, 'canary', 56);
  }
};

// ---------- Without being stuck for two hours on a name ----------

const TRIED = [
  { text: 'x', from: 0.1 },
  { text: 'foo', from: 0.52 },
  { text: 'tmp2', from: 0.98 }
] as const;
const naming: Scene = {
  lasts: 4.4,
  told: 2.7,
  best: 2.5,
  draw(pen, t) {
    const found = 1.78;
    const wakes = settle(t, found, found + 0.45, 1.3);
    const stuck = 1 - ease(t, found, found + 0.3);
    pen.light({ at: { x: 210, y: 130 }, reach: mix(210, 420, ease(t, found, found + 0.4)), near: 0.55, rest: 0.27 });
    clock(pen, 'clock', { x: 566, y: 66 }, 0.96, 1 + 2 * thrown(t, 0, found));
    floor(pen, 'floor', FLOOR + 6, 330, 270);
    office(pen, 470);
    const groans = sway(t, 1.1) * stuck;
    const him = body(
      pen,
      'him',
      sitting(470, t, {
        lean: mix(24, 6, wakes),
        hunch: mix(0.6, 0.12, wakes),
        head: { turn: mix(-0.4, -0.58, wakes), nod: mix(20, -8, wakes) + groans * 3, tilt: mix(-6, 0, wakes) + groans * 3 },
        face: { eyes: mix(0.4, blink(t, 3), wakes), look: { x: -0.7, y: mix(0.5, -0.5, wakes) }, brow: mix(-0.9, 0, wakes), raise: wakes * 0.9, smile: mix(-0.7, 1, wakes), mouth: 0.35 * swell(t, found, found + 0.3, found + 0.9) },
        near: { x: mix(424, 336, wakes), y: mix(196, 270, wakes) + groans * 2, bend: { x: -0.1, y: 1 }, turn: mix(-50, 10, wakes) },
        far: { x: mix(382, 308, wakes), y: mix(178, 268, wakes) + groans * 2, bend: { x: -0.1, y: 1 }, turn: mix(-40, 10, wakes) }
      }),
      HIM
    );
    him.farLeg();
    him.nearLeg();
    him.torso();
    him.farArm();
    him.head();
    sideLaptop(pen, 'laptop', { x: 236, y: DESK_Y - 10 }, 1, 1.12);
    him.nearArm();
    // The names he tries. None of them will do.
    const line = 150;
    pen.line('blank', [{ x: 92, y: line + 14 }, { x: 304, y: line + 14 }], { ink: 'pale', size: 2.3, apart: 7 });
    TRIED.forEach(({ text, from: from0 }, index) => {
      const next = TRIED[index + 1]?.from ?? found;
      const out = ease(t, next - 0.06, next + 0.1);
      const high = 34;
      const x = 198 - (longOf(text) * high) / 2;
      word(pen, `try-${index}`, text, { x, y: line + out * 34 }, high, 'paper', t >= next + 0.1 ? 0 : clamp((t - from0) / 0.2), 0.105 * (1 - out));
      pen.line(`no-${index}`, [{ x: x - 10, y: line - 6 + out * 34 }, { x: x + longOf(text) * high + 4, y: line - 24 + out * 34 }], { ink: 'orange', size: 3.4 * (1 - out), apart: 5, until: clamp((t - from0 - 0.24) / 0.1), shown: t > from0 + 0.24 && t < next + 0.1 ? 1 : 0 });
    });
    const pop = settle(t, found, found + 0.26, 2.2);
    const high = 42 * Math.max(0.01, pop);
    word(pen, 'name', 'price', { x: 198 - (longOf('price') * high) / 2, y: line }, high, 'canary', t < found ? 0 : 1, 0.115);
    ring(pen, 'found', { x: 196, y: line - 18 }, clamp((t - found) / 0.8), 190, 'canary', 54);
    const taps = settle(t, 1.2, found, 0.3);
    herHand(
      pen,
      'her',
      { at: { x: mix(-60, 74, taps) - ease(t, 2.5, 3.6) * 60, y: mix(-60, 44, taps) - ease(t, 2.5, 3.6) * 50 }, turn: 44 + swell(t, found - 0.1, found, found + 0.3) * 6, size: 1.06, curl: [0.04, 0.62, 0.74, 0.8], thumb: 0.5, spread: 0.6, arm: [{ x: -90, y: -90 }] },
      t
    );
  }
};

// ---------- Better, not only more: he breathes on it and wipes it until it shines ----------

const polished: Scene = {
  lasts: 4,
  told: 2.5,
  best: 2.2,
  draw(pen, t) {
    const size = 1.7;
    const breathes = swell(t, 0.05, 0.4, 0.72);
    const wipes = ease(t, 0.62, 0.8) * (1 - ease(t, 1.55, 1.75));
    const shines = ease(t, 0.95, 1.7);
    const shows = settle(t, 1.65, 2.15, 1.3);
    const stone: Point = { x: mix(366, 384, shows), y: mix(290, 236, shows) };
    pen.veil({ at: { x: 330, y: 196 }, wide: 384, tall: 262, soft: 0.34 });
    pen.light({ at: { x: stone.x - 6, y: stone.y - 24 }, reach: mix(90, 330, shines), near: 0.55, rest: mix(0.42, 0.3, shines), ink: 'paper' });
    const rub = { x: Math.cos(t * 15) * 23, y: Math.sin(t * 15) * 17 };
    const him = body(
      pen,
      'him',
      {
        at: { x: 206, y: 448 + breath(t) * 1.6 },
        size,
        turn: 0.44,
        lean: 5 + breathes * 9 - shows * 5,
        head: { turn: mix(0.62, 0.5, shows), nod: mix(12, 0, shows) + breathes * 3, tilt: wipes * sway(t, 2.4) * 2 - shows * 5 },
        face: { eyes: mix(mix(1, 0.6, wipes), blink(t, 2), shows), look: { x: 0.8, y: mix(0.6, 0.1, shows) }, brow: 0.35 * wipes, smile: mix(0.1, 0.95, shows), raise: 0.7 * shows, mouth: breathes > 0.1 ? 0.3 + breathes * 0.24 : 0 },
        near: { x: stone.x - 34, y: stone.y + 38, bend: { x: -0.2, y: 1 }, turn: -10 },
        far: { x: mix(mix(330, stone.x - 8 + rub.x, ease(t, 0.62, 0.8)), 330, shows), y: mix(mix(410, stone.y - 6 + rub.y, ease(t, 0.62, 0.8)), 400, shows), bend: { x: 0.6, y: 1 } }
      },
      HIM
    );
    him.torso();
    him.head();
    pen.ribbon('stone', [stone, { x: stone.x + 0.01, y: stone.y }], 47, shines < 0.5 ? { lit: 'pale', base: 'pale', shade: 'pale', gain: mix(0.7, 1, shines * 2), least: 0.24 } : { lit: 'paper', base: 'canary', shade: 'orange', gain: mix(1, 1.25, shines), least: 0.36 }, {}, { pieces: 3, fine: 1.4 });
    pen.specks('haze', 40, (index) => {
      const life = clamp((t - 0.12 - hashed(index) * 0.36) / 0.55);
      if (life <= 0 || life >= 1) return null;
      return { x: mix(312, stone.x - 18, thrown(life, 0, 1)) + (hashed(index + 0.3) - 0.5) * 20 * life, y: mix(246, stone.y - 8, thrown(life, 0, 1)) + (hashed(index + 0.6) - 0.5) * 74 * life, size: 3 * Math.sin(life * Math.PI), ink: 'paper' };
    });
    him.nearArm();
    if (wipes > 0.02) pen.ribbon('cloth', [{ x: stone.x - 20 + rub.x, y: stone.y - 12 + rub.y }, { x: stone.x + 16 + rub.x, y: stone.y + 6 + rub.y }], 14, RED, { shown: wipes > 0.5 ? 1 : 0 }, { pieces: 4 });
    else pen.ribbon('cloth', [{ x: 372, y: 392 }, { x: 392, y: 400 }], 14, RED, { shown: 0 }, { pieces: 4 });
    him.farArm();
    glint(pen, 'shine', { x: stone.x + 18, y: stone.y - 20 }, swell(t, 1.62, 1.86, 2.5) * 2.7 + 0.8 * shows * (0.8 + 0.2 * sway(t, 0.8)), 'paper', t * 16);
    ring(pen, 'better', stone, clamp((t - 1.7) / 1), 230, 'canary', 60);
  }
};

// ---------- Time for the small things: the last light of a lighthouse that fits on a table ----------

const STRIPES: Pattern = (along) => (Math.floor(along * 5) % 2 === 0 ? PAPER : { lit: 'orange', base: 'red', shade: 'red', least: 0.34 });
/** Stands on its rock, with its lamp on or off. Its lamp is this far over where it stands. */
const LAMP_UP = 222;
function lighthouse(pen: Pen, { x, y }: Point, size: number, lit: number, tilt = 0): Point {
  const angle = (tilt * Math.PI) / 180;
  const up = (high: number, out = 0): Point => ({ x: x + (Math.sin(angle) * high + Math.cos(angle) * out) * size, y: y - (Math.cos(angle) * high - Math.sin(angle) * out) * size });
  pen.ribbon('house.rock', [up(6, -62), up(15, -20), up(6, 62)], (along) => size * (9 + 9 * Math.sin(along * Math.PI)), PALE, {}, { pieces: 6 });
  pen.ribbon('house.tower', [up(16), up(196)], (along) => size * mix(33, 20, along), STRIPES, {}, { cut: true, pieces: 12 });
  pen.ribbon('house.balcony', [up(198, -28), up(198, 28)], 5 * size, PAPER, {}, { pieces: 3 });
  pen.ribbon('house.lantern', [up(205), up(236)], 14 * size, lit > 0.5 ? flat('canary', 0.95) : { lit: 'pale', base: 'pale', shade: 'pale', flat: 0.2 }, {}, { cut: true, pieces: 3, fine: 1.3 });
  pen.ribbon('house.roof', [up(239), up(262)], (along) => size * mix(20, 2, along), RED, {}, { cut: true, pieces: 4, fine: 1.2 });
  return up(LAMP_UP);
}
/** The two beams, going round: they get long and short, and one of them goes over whoever looks. */
function beams(pen: Pen, at: Point, turn: number, shown: number, long: number): void {
  pen.specks('beams', 300, (index) => {
    if (shown <= 0.02) return null;
    const side = index % 2 === 0 ? 1 : -1;
    const reach = Math.cos(turn) * side;
    const along = hashed(index) ** 0.7;
    const wide = mix(6, 74, along) * (0.5 + 0.5 * Math.abs(reach));
    return { x: at.x + reach * (18 + along * long) * shown, y: at.y + (hashed(index + 0.4) - 0.5) * 2 * wide, size: mix(3.1, 1.1, along) * shown, ink: index % 5 === 0 ? 'paper' : 'canary' };
  });
}

const details: Scene = {
  lasts: 4.6,
  told: 2.4,
  best: 2.3,
  draw(pen, t) {
    const size = 1.5;
    const placed = 1.34;
    const comes = ease(t, 0, placed);
    const works = 1 - ease(t, placed, placed + 0.3);
    const back = settle(t, placed + 0.16, placed + 0.75, 1);
    const lit = t > placed ? ease(t, placed, placed + 0.2) : 0;
    const turn = Math.max(0, t - placed - 0.1) * 1.75;
    const shakes = sway(t, 7) * 0.8 * works;
    pen.veil({ at: { x: 330, y: 200 }, wide: 420, tall: 268, soft: 0.3 });
    const scale = 0.76;
    const stands: Point = { x: 246, y: 396 };
    const lamp: Point = { x: stands.x, y: stands.y - LAMP_UP * scale };
    // When a beam goes over him, his face lights up.
    const over = Math.max(0, Math.cos(turn)) * lit;
    pen.light({ at: { x: lamp.x + 20, y: lamp.y }, reach: mix(90, mix(200, 420, over), lit), near: 0.5, rest: mix(0.44, 0.3, lit), ink: lit > 0.4 ? 'paper' : 'paper' });
    beams(pen, lamp, turn, lit, 330);
    pen.ribbon('table', [{ x: 30, y: 404 }, { x: 640, y: 404 }], 8, ORANGE, {}, { pieces: 6 });
    lighthouse(pen, stands, scale, lit);
    const tip: Point = { x: mix(300, lamp.x + 2, comes) + shakes, y: mix(186, lamp.y - 2, comes) + shakes * 0.6 };
    const holds: Point = { x: mix(tip.x + 72, 388, back), y: mix(tip.y + 30, 352, back) };
    const him = body(
      pen,
      'him',
      {
        at: { x: 520, y: 442 },
        size,
        turn: -0.5,
        lean: mix(18, 6, back),
        hunch: mix(0.3, 0.05, back),
        head: { turn: mix(-0.66, -0.56, back), nod: mix(6, -4, back), tilt: mix(-5, 4, back) },
        face: {
          eyes: works > 0.4 ? [0.95, 0.1] : [blink(t, 3), blink(t, 3)],
          look: { x: -0.8, y: mix(0.1, -0.1, back) },
          brow: 0.4 * works,
          raise: back * 0.9,
          smile: mix(0.05, 1, back),
          tongue: ease(works, 0.25, 0.55)
        },
        near: { x: mix(452, 462, back), y: 392, bend: { x: 1, y: 0.3 } },
        far: { ...holds, bend: { x: 0.2, y: 1 }, turn: -10 }
      },
      HIM
    );
    him.torso();
    him.head();
    him.nearArm();
    const grips = works > 0.1 ? 1 : 0;
    for (const side of [-1, 1]) pen.line(`tweezers-${side}`, [{ x: holds.x - 14, y: holds.y - 6 }, { x: mix(holds.x, tip.x, 0.6), y: mix(holds.y, tip.y, 0.6) + side * 5 }, { x: tip.x + 4, y: tip.y + side * 1.4 }], { ink: 'pale', size: 1.9 * grips, apart: 3.8 });
    him.farArm();
    glint(pen, 'last', t > placed ? lamp : tip, mix(0.8, 0.5, lit) + swell(t, placed - 0.02, placed + 0.14, placed + 0.7) * 2.2, 'paper', t * 30);
    ring(pen, 'lights', lamp, clamp((t - placed) / 1), 240, 'canary', 60);
  }
};

// ---------- What they make together: whose is it? ----------

const sharing: Scene = {
  lasts: 4.6,
  told: 2.4,
  best: 2.4,
  draw(pen, t) {
    const size = 1.28;
    // He brings it closer to himself, and finds out that it is still tied to her.
    const pulls = through(t, [0, 0], [0.85, 0], [1.4, 1], [1.75, 0.72], [2.3, 0.8]);
    const pluck = Math.exp(-Math.max(0, t - 1.4) * 2.4) * (t > 1.4 ? 1 : 0);
    const shared: Point = { x: 288 - pulls * 24 + sway(t, 0.3) * 2, y: 290 + sway(t, 0.24) * 2 };
    const tilt = -pulls * 7;
    pen.light({ at: { x: shared.x, y: shared.y - 150 }, reach: 300, near: 0.55, rest: 0.32, ink: 'paper' });
    floor(pen, 'floor', FLOOR + 5, 240, 220);
    beams(pen, { x: shared.x + Math.sin((tilt * Math.PI) / 180) * 154, y: shared.y - 154 }, t * 1.1 + 0.6, 0.86, 200);
    const legs = standing(158, FLOOR, size, 18);
    const him = body(
      pen,
      'him',
      {
        ...legs,
        at: { x: legs.at.x + 12 - pulls * 14, y: legs.at.y },
        size,
        turn: 0.52,
        lean: 4 - pulls * 6,
        head: { turn: through(t, [0, 0.5], [1.5, 0.5], [2, 0.62], [3.2, 0.62], [3.7, 0.4]), nod: through(t, [0, 0], [1.4, 0], [1.9, -9], [3.1, -9], [3.6, 8]), tilt: through(t, [0, 3], [1.6, 3], [2.2, -5], [3.4, -5], [4, 4]) },
        face: { eyes: blink(t, 1), look: { x: 0.8, y: through(t, [0, 0], [1.5, 0], [2, -0.6], [3.2, -0.6], [3.7, 0.4]) }, smile: through(t, [0, 0.8], [1.3, 0.8], [1.9, -0.1], [3.4, -0.2]), brow: mix(0, -0.8, ease(t, 1.6, 2.1)), raise: 0.7 * swell(t, 1.5, 1.9, 3.4) },
        near: { x: shared.x - 52, y: shared.y - 4, bend: { x: -0.2, y: 1 }, turn: -14 },
        far: { x: shared.x - 32, y: shared.y - 14, bend: { x: 0.2, y: 1 }, turn: -14 }
      },
      HIM
    );
    him.legs();
    him.farArm();
    him.torso();
    him.head();
    lighthouse(pen, { x: shared.x, y: shared.y + 6 }, 0.7, 1, tilt);
    him.nearArm();
    const wrist: Point = { x: 452, y: 242 + sway(t, 0.27) * 3 };
    herHand(pen, 'her', { at: wrist, turn: 160, size: 1.46, curl: mix(0.34, 0.24, pulls), thumb: 0.62, flip: true, spread: 0.7, arm: [{ x: 690, y: 40 }] }, t);
    // The threads, from everywhere in it to her. They sound when he pulls.
    for (let index = 0; index < 6; index += 1) {
      const start: Point = { x: shared.x + 8 - index * 1.4, y: shared.y - 20 - index * 27 };
      const end: Point = { x: wrist.x - 4 + index * 9, y: wrist.y - 26 - index * 9 };
      const slack = mix(26, 3, clamp(pulls)) + Math.sin(t * 34 + index) * 7 * pluck;
      pen.line(`tie-${index}`, [start, { x: mix(start.x, end.x, 0.5), y: mix(start.y, end.y, 0.5) + slack }, end], { ink: 'canary', size: 1.5, apart: 4.8 });
      // It comes out of what he made and goes into her hand.
      const gone = (t * 0.55 + index * 0.17) % 1;
      pen.dot(`tie-${index}.light`, ...along(start, end, slack, gone), 3.1 * clamp(Math.sin(gone * Math.PI) * 5), 'paper');
    }
  }
};
/** On a thread that hangs a little. */
const along = (a: Point, b: Point, slack: number, share: number): readonly [number, number] => {
  const { x, y } = between(a, b, share);
  return [x, y + Math.sin(share * Math.PI) * slack];
};

// ---------- His: he signs it ----------

const SIGNATURE: readonly (readonly [number, number])[] = [
  [0, 0], [6, -64], [14, -92], [22, -60], [16, 4], [44, -4], [74, -36], [58, -84], [18, -92], [30, -96], [78, -70], [92, -20], [104, -2], [118, -26], [112, -34], [102, -20], [116, 0], [132, -28], [140, 0], [150, -26], [162, -4], [170, -28], [182, -2], [198, -10], [224, -30], [250, -20]
];
/** How much of it is written by then. */
const writtenBy = (t: number): number => through(t, [0.08, 0], [0.35, 0.16], [0.75, 0.62], [1.1, 1]);
const signing: Scene = {
  lasts: 3.8,
  told: 2.3,
  best: 1.6,
  draw(pen, t) {
    const writes = writtenBy(t);
    const under = ease(t, 1.24, 1.5);
    pen.veil({ at: { x: 330, y: 214 }, wide: 420, tall: 290, soft: 0.34 });
    pen.light({ at: { x: -0.4, y: -0.8 }, near: 0.7, rest: 0.34 });
    pen.form('paper', CONTRACT, { x: 296, y: 214, turn: -5 });
    const angle = (-5 * Math.PI) / 180;
    const onPaper = (x: number, y: number): Point => ({ x: 296 + x * Math.cos(angle) - y * Math.sin(angle), y: 214 + x * Math.sin(angle) + y * Math.cos(angle) });
    const path = SIGNATURE.map(([x, y]) => onPaper(x - 128, y + 74));
    const line = [onPaper(-120, 98), onPaper(20, 90), onPaper(140, 88)];
    pen.line('signature', path, { ink: 'over', size: 3.7, apart: 4, until: writes });
    pen.line('under', line, { ink: 'over', size: 3.7, apart: 4, until: under, shown: under > 0 ? 1 : 0 });
    // The tip goes where the line ends.
    const upTo = (points: readonly Point[], share: number): Point => {
      const at = clamp(share) * (points.length - 1);
      const index = Math.min(points.length - 2, Math.floor(at));
      return between(points[index] ?? { x: 0, y: 0 }, points[index + 1] ?? { x: 0, y: 0 }, at - index);
    };
    const tipAt = (when: number): Point => {
      const back = ease(when, 1.1, 1.24);
      const lifts = settle(when, 1.55, 2.05, 1);
      const nib = back === 1 ? upTo(line, ease(when, 1.24, 1.5)) : between(upTo(path, writtenBy(when)), line[0] ?? { x: 0, y: 0 }, back);
      return { x: nib.x + lifts * 46, y: nib.y - Math.sin(back * Math.PI) * 22 - lifts * 40 };
    };
    const tip = tipAt(t);
    // The hand does not follow every turn of the letters: it goes where they go, and the pen turns in the fingers.
    const around = [-0.09, -0.06, -0.03, 0, 0.03, 0.06, 0.09].map((late) => tipAt(t + late));
    const calm: Point = { x: around.reduce((sum, { x }) => sum + x, 0) / around.length, y: around.reduce((sum, { y }) => sum + y, 0) / around.length };
    const pose = { at: { x: 0, y: 0 }, turn: 206 + (writes - 0.5) * 6, size: 1.62, curl: [0.26, 0.42, 0.6, 0.74], flip: true, spread: 0.5 } as const;
    const finger = tipOf(pose);
    const web = onHand(pose, 14, -15);
    const reaches = Math.hypot(finger.x - web.x, finger.y - web.y);
    const wrist: Point = { x: calm.x - finger.x - ((finger.x - web.x) / reaches) * 34, y: calm.y - finger.y - ((finger.y - web.y) / reaches) * 34 };
    const held: Point = { x: wrist.x + web.x, y: wrist.y + web.y };
    const long = Math.hypot(tip.x - held.x, tip.y - held.y);
    const go: Point = { x: (tip.x - held.x) / long, y: (tip.y - held.y) / long };
    const onPen = (back0: number): Point => ({ x: tip.x - go.x * back0, y: tip.y - go.y * back0 });
    hand(
      pen,
      'his',
      {
        ...pose,
        at: wrist,
        thumb: 0.3,
        arm: [{ x: wrist.x + 250, y: wrist.y + 130 }, { x: wrist.x + 110, y: wrist.y + 52 }],
        holds: () => {
          pen.ribbon('pen.body', [onPen(210), onPen(22)], 7.8, { lit: 'canary', base: 'orange', shade: 'red', least: 0.4 }, {}, { cut: true, pieces: 3 });
          pen.ribbon('pen.nib', [onPen(22), tip], (share) => mix(6.4, 1, share), DARK, {}, { cut: true, pieces: 3, fine: 1.4 });
        }
      },
      { lit: 'paper', base: 'paper', shade: 'orange', gain: 1.2, least: 0.38 },
      {},
      PALE
    );
    glint(pen, 'done', onPaper(152, 60), swell(t, 1.6, 1.82, 2.7) * 1.9, 'canary', t * 20);
  }
};
const CONTRACT: Form = {
  box: { left: -190, top: -180, width: 380, height: 360 },
  pieces: [
    { d: box(-186, -176, 372, 352, 8), cloth: { lit: 'paper', base: 'paper', shade: 'paper', flat: 0.74 }, round: 0 },
    { d: [0, 1, 2, 3, 4].map((row) => box(-150, -146 + row * 26, row === 4 ? 150 : 290 - (row % 2) * 34, 7, 3)).join(' '), cloth: flat('pale', 0.6), round: 0 }
  ]
};

// ---------- A voice made out of a text: he plays its lines like strings ----------

const STRINGS = 6;
const LETTERS_IN_A_LINE = 98;
const voicing: Scene = {
  lasts: 4.6,
  told: 2.3,
  best: 1.25,
  draw(pen, t) {
    const size = 1.2;
    const row = (index: number): number => 92 + index * 35;
    // Down, up, and down again.
    const strums: readonly { readonly from: number; readonly until: number; readonly isDown: boolean }[] = [
      { from: 0.3, until: 0.85, isDown: true },
      { from: 1.35, until: 1.9, isDown: false },
      { from: 2.5, until: 3.05, isDown: true }
    ];
    const handY = through(t, [0, 78], [0.3, 78], [0.85, 286], [1.35, 286], [1.9, 78], [2.5, 78], [3.05, 286], [3.8, 250]);
    const pluckedAt = (index: number): number => strums.reduce((latest, { from: from0, until, isDown }) => {
      const share = (row(index) - 78) / 208;
      const when = mix(from0, until, isDown ? share : 1 - share);
      return t >= when ? when : latest;
    }, -9);
    const loud = (index: number): number => Math.exp(-(t - pluckedAt(index)) * 1.5);
    pen.light({ at: { x: 250, y: 150 }, reach: 360, near: 0.6, rest: 0.32, ink: 'paper' });
    floor(pen, 'floor', FLOOR + 5, 450, 180);
    pen.form('page', SHEET_OF_PAPER, { x: 38, y: 180, size: 1.72 });
    pen.specks('text', STRINGS * LETTERS_IN_A_LINE, (key) => {
      const index = Math.floor(key / LETTERS_IN_A_LINE);
      const letter = key % LETTERS_IN_A_LINE;
      const x = -26 + letter * 7;
      const much = loud(index) * ease(x, 60, 230);
      const isGap = hashed(Math.floor(letter / 1) * 3.7 + index * 91) < 0.2 || (letter + index * 3) % 9 === 0;
      const wave = Math.sin(x * 0.052 - t * 15 + index) * 15 * much + Math.sin(x * 0.021 - t * 9) * 7 * much;
      const isOnPaper = x < 118;
      const end = 1 - ease(x, 560, 660);
      return { x, y: row(index) + wave, size: (isGap ? 2.7 * clamp(much * 1.6) : isOnPaper ? 2 : 2.7 + much * 1) * end, ink: isOnPaper ? 'over' : much > 0.34 ? 'canary' : 'paper' };
    });
    const legs = standing(484, FLOOR, size, 18, -1);
    const plays = (handY - 182) / 104;
    const him = body(
      pen,
      'him',
      {
        ...legs,
        at: { x: legs.at.x - 4, y: legs.at.y + Math.max(0, plays) * 7 },
        size,
        turn: -0.52,
        lean: 5 + plays * 8,
        head: { turn: -0.5, nod: plays * 11 - 3, tilt: sway(t, 0.45) * 7 },
        face: { eyes: mix(0.12, 1, swell(t, 0.9, 1.1, 1.5) + swell(t, 2, 2.2, 2.6) * 0.8 + (t < 0.3 ? 1 : 0)), look: { x: -0.7, y: plays * 0.5 }, smile: 0.9, raise: 0.4 - plays * 0.3, brow: -0.2 },
        near: { x: 512, y: 292, bend: { x: 1, y: 0.4 } },
        far: { x: 392, y: mix(118, 262, clamp((handY - 78) / 208)), bend: { x: 0.2, y: 1 }, turn: plays * 26 }
      },
      HIM
    );
    him.legs();
    him.torso();
    him.head();
    him.nearArm();
    him.farArm();
  }
};

export const HIGH = { proud, animating, editing, merging, naming, polished, details, sharing, signing, voicing };
