// What he has won: he has never done this much. Everything here goes up, and he does it with his hands.

import type { Point } from '../shapes';
import { blink, body, breath, CANARY, DARK, HIM, ORANGE, PALE, PAPER, RED, STANDING, type Stance } from './cast';
import { behind, DESK_Y, floor, FLOOR, office, sitting } from './desk';
import { planted, standing } from './gait';
import { cue, cues, every } from './heard';
import type { Cloth, Form, Pattern, Pen, Scene, Veil } from './pen';
import { between, box, disc, hand, herHand, onHand, sideLaptop, tipOf } from './props';
import { ball, burst, clock, glint, longOf, ring, SHEET_OF_PAPER, word } from './things';
import { clamp, ease, fall, hashed, mix, settle, sway, swell, through, thrown } from './time';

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
/** He is on top of each of them this long after it comes. */
const UP_IN = 0.44;
const onTopAt = (index: number): number => (COMES[index] ?? 0) + UP_IN;

const proud: Scene = {
  lasts: 4.2,
  told: 2.7,
  best: 2.3,
  heard: [...COMES.map((_, index) => cue(onTopAt(index), 'block', { take: index, rate: 0.9 + index * 0.1 })), ...cues([2, 2.09, 2.21], 'pop'), cue(2.42, 'land', { level: 0.7 })],
  draw(pen, t) {
    const size = 0.92;
    const level = COMES.filter((_, index) => t >= onTopAt(index)).length;
    const rising = COMES.findIndex((from0, index) => t >= from0 && t < onTopAt(index));
    const jump = rising < 0 ? 0 : (t - (COMES[rising] ?? 0)) / UP_IN;
    const cheers = settle(t, 1.95, 2.35, 1.5);
    const lastHop = clamp((t - 2) / 0.42);
    const air = Math.sin(clamp(jump) * Math.PI);
    const up = air * 34 + jump * STEP + Math.sin(lastHop * Math.PI) * 24;
    const isUp = rising >= 0 || (lastHop > 0 && lastHop < 1);
    const landed = Math.max(...COMES.map((_, index) => swell(t, onTopAt(index) - 0.01, onTopAt(index) + 0.07, onTopAt(index) + 0.3)), swell(t, 2.41, 2.49, 2.74));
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
      const life = clamp((t - onTopAt(which)) / 0.5);
      if (life <= 0 || life >= 1) return null;
      const side = index % 2 === 0 ? 1 : -1;
      return { x: 330 + side * (70 + thrown(life, 0, 1) * (20 + index)), y: FLOOR - (which + 1) * STEP + STEP - 3 - thrown(life, 0, 1) * (index % 5) * 4, size: 3 * (1 - life), ink: 'paper' };
    });
  }
};

// ---------- In that time, now: three things in the air at once ----------

/** A piece of film, and what one shouts through. The third one is the ball somebody drew. */
const FILM: Form = {
  box: { left: -40, top: -27, width: 80, height: 54 },
  pieces: [
    { d: box(-39, -26, 78, 52, 4), cloth: DARK, round: 4 },
    { d: [-31, -17, -3, 11, 25].map((x) => `${box(x, -23, 7, 6, 1)} ${box(x, 17, 7, 6, 1)}`).join(' '), cloth: flat('paper'), round: 0 },
    { d: box(-32, -13, 64, 26, 2), cloth: flat('canary'), round: 0 },
    { d: 'M-7 -9 L10 0 L-7 9Z', cloth: flat('over', 0), round: 0 }
  ]
};
const HORN: Form = {
  box: { left: -44, top: -34, width: 88, height: 74 },
  pieces: [
    { d: 'M-8 10 L8 10 L12 38 L-1 38Z', cloth: DARK, round: 4 },
    { d: 'M-34 -9 L28 -31 L28 31 L-34 11Z', cloth: RED, round: 9 },
    { d: box(27, -33, 11, 66, 5), cloth: PAPER, round: 5 },
    { d: box(-43, -9, 12, 20, 4), cloth: PAPER, round: 5 }
  ]
};
/** One is thrown every beat, first with one hand and then with the other, and stays this long in the air. */
const BEAT = 0.4;
const AIR = 0.76;
const TURN = BEAT * 3;
const HANDS: Point = { x: 330, y: 288 };
const [INSIDE, OUTSIDE] = [84, 120] as const;
/** Where a hand is: it throws from inside, and catches further out. */
function juggles(side: number, t: number): Point {
  const cycle = BEAT * 2;
  const since = (((t - (side < 0 ? 0 : BEAT)) % cycle) + cycle) % cycle;
  const empty = AIR - BEAT;
  const out = since < empty ? ease(since, 0, empty) : 1 - ease(since, empty, cycle);
  const dip = since < empty ? 0 : Math.sin(clamp((since - empty) / (cycle - empty)) * Math.PI) * 26;
  return { x: HANDS.x + side * mix(INSIDE, OUTSIDE, out), y: HANDS.y + dip };
}
/** Where the thing that was thrown on this beat is by now, and how far it has turned. */
function thrownOn(index: number, t: number): { readonly at: Point; readonly turn: number; readonly hit: number } {
  const since = t + TURN * 4 - index * BEAT;
  const throws = Math.floor(since / TURN);
  const gone = since - throws * TURN;
  const side = (index + throws * 3) % 2 === 0 ? -1 : 1;
  const turns = throws + clamp(gone / AIR);
  if (gone >= AIR) {
    const palm = juggles(-side, t);
    return { at: { x: palm.x, y: palm.y - 26 }, turn: turns, hit: 1 - clamp((gone - AIR) / 0.14) };
  }
  const flies = gone / AIR;
  // Over his head, not in front of his face.
  return { at: { x: HANDS.x + side * mix(INSIDE, -OUTSIDE, ease(flies, 0, 1)), y: HANDS.y - 26 - 4 * 204 * flies * (1 - flies) }, turn: turns, hit: 0 };
}

const juggling: Scene = {
  lasts: 6,
  told: 2.8,
  best: 1.9,
  heard: cues(every(BEAT, AIR - BEAT, 6), 'ball', { level: 0.65 }),
  draw(pen, t) {
    const size = 0.98;
    const legs = standing(HANDS.x, FLOOR, size, 19);
    const all = [0, 1, 2].map((index) => thrownOn(index, t));
    const highest = all.reduce((top, one) => (one.at.y < top.at.y ? one : top));
    const bounce = Math.abs(Math.sin((t / BEAT) * Math.PI)) * 4;
    pen.light({ at: { x: 0.1, y: -0.9 }, near: 0.64, rest: 0.32 });
    floor(pen, 'floor', FLOOR + 6, 330, 260);
    clock(pen, 'clock', { x: 560, y: 92 }, 0.96, 7 + t * 0.12);
    const him = body(
      pen,
      'him',
      {
        ...legs,
        at: { x: legs.at.x + sway(t, 1 / (BEAT * 4)) * 5, y: legs.at.y + bounce },
        size,
        turn: 0.06,
        lean: sway(t, 1 / (BEAT * 4), 0.1) * 2.4,
        head: { turn: clamp((highest.at.x - HANDS.x) / 220, -0.4, 0.4), nod: -13, tilt: sway(t, 1 / (BEAT * 4), 0.2) * 5 },
        face: { eyes: blink(t, 7), look: { x: clamp((highest.at.x - HANDS.x) / 90, -1, 1), y: -0.9 }, raise: 0.8, smile: 1 },
        near: { ...juggles(-1, t), bend: { x: -1, y: 0.7 }, turn: 60 },
        far: { ...juggles(1, t), bend: { x: 1, y: 0.7 }, turn: -60 }
      },
      HIM
    );
    him.legs();
    him.torso();
    him.head();
    him.nearArm();
    him.farArm();
    const [round, film, horn] = all;
    if (!round || !film || !horn) return;
    ball(pen, 'ball', round.at, 1.2, round.hit * 0.6, { x: 0, y: -0.6 }, blink(t, 1));
    pen.form('film', FILM, { ...film.at, size: 1.06, turn: film.turn * 360 - 8 });
    pen.form('horn', HORN, { ...horn.at, size: 1.02, turn: horn.turn * 360 - 14 });
    // The way each one has just come.
    pen.specks('trails', 54, (index) => {
      const old = 0.03 + (Math.floor(index / 3) / 18) * 0.3;
      const { at, hit } = thrownOn(index % 3, t - old);
      return hit > 0 || at.y > HANDS.y - 76 ? null : { x: at.x + (hashed(index) - 0.5) * 16, y: at.y + (hashed(index + 0.5) - 0.5) * 16, size: 2.6 * (1 - old / 0.34), ink: index % 2 === 0 ? 'canary' : 'paper' };
    });
  }
};

// ---------- Without being stuck for two hours on a name ----------

const TRIED = [
  { text: 'x', from: 0.1 },
  { text: 'foo', from: 0.52 },
  { text: 'tmp2', from: 0.98 }
] as const;
/** When the name comes to him. */
const FOUND = 1.78;

const naming: Scene = {
  lasts: 4.4,
  told: 2.7,
  best: 2.5,
  heard: [cue(0, 'clock'), cue(FOUND, 'idea')],
  draw(pen, t) {
    const wakes = settle(t, FOUND, FOUND + 0.45, 1.3);
    const stuck = 1 - ease(t, FOUND, FOUND + 0.3);
    pen.light({ at: { x: 210, y: 130 }, reach: mix(210, 420, ease(t, FOUND, FOUND + 0.4)), near: 0.55, rest: 0.27 });
    clock(pen, 'clock', { x: 566, y: 66 }, 0.96, 1 + 2 * thrown(t, 0, FOUND));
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
        face: { eyes: mix(0.4, blink(t, 3), wakes), look: { x: -0.7, y: mix(0.5, -0.5, wakes) }, brow: mix(-0.9, 0, wakes), raise: wakes * 0.9, smile: mix(-0.7, 1, wakes), mouth: 0.35 * swell(t, FOUND, FOUND + 0.3, FOUND + 0.9) },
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
      const next = TRIED[index + 1]?.from ?? FOUND;
      const out = ease(t, next - 0.06, next + 0.1);
      const high = 34;
      const x = 198 - (longOf(text) * high) / 2;
      word(pen, `try-${index}`, text, { x, y: line + out * 34 }, high, 'paper', t >= next + 0.1 ? 0 : clamp((t - from0) / 0.2), 0.105 * (1 - out));
      pen.line(`no-${index}`, [{ x: x - 10, y: line - 6 + out * 34 }, { x: x + longOf(text) * high + 4, y: line - 24 + out * 34 }], { ink: 'orange', size: 3.4 * (1 - out), apart: 5, until: clamp((t - from0 - 0.24) / 0.1), shown: t > from0 + 0.24 && t < next + 0.1 ? 1 : 0 });
    });
    const pop = settle(t, FOUND, FOUND + 0.26, 2.2);
    const high = 42 * Math.max(0.01, pop);
    word(pen, 'name', 'price', { x: 198 - (longOf('price') * high) / 2, y: line }, high, 'canary', t < FOUND ? 0 : 1, 0.115);
    ring(pen, 'found', { x: 196, y: line - 18 }, clamp((t - FOUND) / 0.8), 190, 'canary', 54);
    const taps = settle(t, 1.2, FOUND, 0.3);
    herHand(
      pen,
      'her',
      { at: { x: mix(-60, 74, taps) - ease(t, 2.5, 3.6) * 60, y: mix(-60, 44, taps) - ease(t, 2.5, 3.6) * 50 }, turn: 44 + swell(t, FOUND - 0.1, FOUND, FOUND + 0.3) * 6, size: 1.06, curl: [0.04, 0.62, 0.74, 0.8], thumb: 0.5, spread: 0.6, arm: [{ x: -90, y: -90 }] },
      t
    );
  }
};

// ---------- Better, not only more: he breathes on it and wipes it until it shines ----------

const polished: Scene = {
  lasts: 4,
  told: 2.5,
  best: 2.2,
  heard: [cue(0.62, 'wipe'), cue(1.7, 'note', { take: 9 })],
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

const table = (pen: Pen): void => pen.ribbon('table', [{ x: 30, y: 404 }, { x: 690, y: 404 }], 8, ORANGE, {}, { pieces: 6 });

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

const UNFINISHED = [{ x: 62, high: 78 }, { x: 116, high: 52 }, { x: 168, high: 24 }] as const;

/** The last lamp is in its place. */
const PLACED = 1.34;

const details: Scene = {
  lasts: 4.6,
  told: 2.4,
  best: 2.3,
  heard: [cue(PLACED, 'lamp', { take: 1, level: 0.7 }), cue(PLACED + 0.03, 'note', { take: 7 }), cue(PLACED + 0.13, 'note', { take: 9 })],
  draw(pen, t) {
    const size = 1.5;
    const comes = ease(t, 0, PLACED);
    const works = 1 - ease(t, PLACED, PLACED + 0.3);
    const back = settle(t, PLACED + 0.16, PLACED + 0.75, 1);
    const lit = t > PLACED ? ease(t, PLACED, PLACED + 0.2) : 0;
    const turn = Math.max(0, t - PLACED - 0.1) * 1.75;
    const shakes = sway(t, 7) * 0.8 * works;
    const veil: Veil = { at: { x: 330, y: 200 }, wide: 420, tall: 268, soft: 0.3 };
    pen.veil(veil);
    const scale = 0.76;
    const stands: Point = { x: 246, y: 396 };
    const lamp: Point = { x: stands.x, y: stands.y - LAMP_UP * scale };
    // When a beam goes over him, his face lights up.
    const over = Math.max(0, Math.cos(turn)) * lit;
    pen.light({ at: { x: lamp.x + 20, y: lamp.y }, reach: mix(90, mix(200, 420, over), lit), near: 0.5, rest: mix(0.44, 0.3, lit), ink: lit > 0.4 ? 'paper' : 'paper' });
    beams(pen, lamp, turn, lit, 330);
    // The ones there was never time to finish.
    UNFINISHED.forEach(({ x, high }, index) => unfinished(pen, `old-${index}`, { x, y: TABLE_Y }, high));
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
    behind(
      pen,
      406,
      () => {
        him.torso();
        him.head();
      },
      veil
    );
    table(pen);
    him.nearArm();
    const grips = works > 0.1 ? 1 : 0;
    for (const side of [-1, 1]) pen.line(`tweezers-${side}`, [{ x: holds.x - 14, y: holds.y - 6 }, { x: mix(holds.x, tip.x, 0.6), y: mix(holds.y, tip.y, 0.6) + side * 5 }, { x: tip.x + 4, y: tip.y + side * 1.4 }], { ink: 'pale', size: 1.9 * grips, apart: 3.8 });
    him.farArm();
    glint(pen, 'last', t > PLACED ? lamp : tip, mix(0.8, 0.5, lit) + swell(t, PLACED - 0.02, PLACED + 0.14, PLACED + 0.7) * 2.2, 'paper', t * 30);
    ring(pen, 'lights', lamp, clamp((t - PLACED) / 1), 240, 'canary', 60);
  }
};

// ---------- What they make together: whose is it? ----------

const sharing: Scene = {
  lasts: 4.6,
  told: 2.4,
  best: 2.4,
  heard: [cue(1.4, 'note', { take: 3 }), cue(1.47, 'note', { take: 6 })],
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
        hunch: breath(t) * 0.06,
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
  heard: [cue(0.08, 'pencil', { take: 0 }), cue(1.24, 'pencil', { take: 1 })],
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
      // Off the paper it goes up and down with whoever holds it.
      return { x: nib.x + lifts * 46, y: nib.y - Math.sin(back * Math.PI) * 22 - lifts * (40 + breath(when) * 2.2) };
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

// ---------- Whether he has read it: it is longer than what anybody reads ----------

/** When he lets go of the roll, when it gets to the ground and when it stops, far away and with paper left. */
const UNROLLS = { from: 0.3, lands: 0.62, stops: 1.75 } as const;
const PAGE = { x: 372, top: 204, half: 46 } as const;
const ROWS = Array.from({ length: 10 }, (_, row) => ({ y: PAGE.top + 26 + row * 18, long: 0.62 + hashed(row + 4) * 0.38 }));
/** The line that is wrong. It is there for whoever reads it. */
const WRONG = 5;
const ROLL = 23;
const ROLL_OF_PAPER: Form = {
  box: { left: -ROLL - 1, top: -ROLL - 1, width: ROLL * 2 + 2, height: ROLL * 2 + 2 },
  pieces: [
    { d: disc(0, 0, ROLL), cloth: PAPER, round: 7 },
    { d: disc(0, 0, ROLL * 0.42), cloth: ORANGE, round: 0 }
  ]
};
const unread: Scene = {
  lasts: 4,
  told: 2.1,
  best: 1.5,
  heard: [cue(UNROLLS.from, 'page', { take: 3 }), cue(UNROLLS.lands, 'land', { level: 0.6 })],
  draw(pen, t) {
    const drops = fall(t, UNROLLS.from, UNROLLS.lands);
    const goes = thrown(t, UNROLLS.lands, UNROLLS.stops);
    const laughs = ease(t, 0.95, 1.15) * (1 - ease(t, 1.8, 2.15));
    const shakes = laughs * Math.abs(sway(t, 2.6));
    const ignores = ease(t, 1.85, 2.35);
    pen.light({ at: { x: -0.5, y: -0.8 }, near: 0.7, rest: 0.4 });
    floor(pen, 'floor', FLOOR, 330, 320);

    // It hangs from his hand, and from the ground on it is seen from its edge.
    const thick = ROLL * mix(1.15, 0.7, goes);
    const bounces = Math.abs(Math.sin(goes * Math.PI * 3)) * (1 - goes) * 16;
    const roll: Point = { x: PAGE.x + goes * 400, y: mix(PAGE.top + 14, FLOOR - thick, drops) - bounces };
    const bottom = mix(PAGE.top + 14, FLOOR - 4, drops);
    pen.ribbon('ground', [{ x: PAGE.x, y: FLOOR - 3 }, { x: Math.max(PAGE.x + 1, roll.x), y: FLOOR - 3 }], 5, flat('paper', 0.6), { shown: goes > 0 ? 1 : 0 }, { cut: true, pieces: 6 });
    pen.ribbon('sheet', [{ x: PAGE.x, y: PAGE.top }, { x: PAGE.x, y: bottom }], PAGE.half, flat('paper', 0.74), {}, { cut: true, pieces: 6 });
    ROWS.forEach(({ y, long }, row) => {
      const isWrong = row === WRONG;
      const blinks = isWrong ? mix(0.7, 1.25, ease(t, 1.1, 1.4) * (0.5 + 0.5 * sway(t, 1.3))) : 1;
      const left = PAGE.x - PAGE.half + 12;
      pen.line(`row-${row}`, [{ x: left, y }, { x: left + (PAGE.half * 2 - 24) * long, y }], { ink: isWrong ? 'red' : 'over', size: y < bottom - 6 ? (isWrong ? 3.6 : 2) * blinks : 0, apart: isWrong ? 5 : 4.4 });
    });
    pen.form('roll', ROLL_OF_PAPER, { ...roll, size: thick / ROLL, turn: goes * 900 });

    const flaps = laughs * sway(t, 2.2);
    body(
      pen,
      'him',
      {
        ...standing(266, FLOOR, 1, 15),
        // Never past the front: his arms would change places.
        turn: through(t, [0, 0.4], [0.7, 0.42], [1.15, 0.08], [1.85, 0.06], [2.35, 0.12]),
        lean: -5 * laughs - 3 * shakes,
        head: {
          turn: through(t, [0, 0.55], [0.35, 0.6], [0.72, 0.62], [1.1, -0.12], [1.85, -0.2], [2.35, -0.62]),
          nod: through(t, [0, 2], [0.35, 0], [0.7, 15], [1.1, -9], [1.85, -8], [2.35, -5]) - shakes * 7,
          tilt: -5 * laughs
        },
        face: {
          eyes: Math.min(blink(t, 3), mix(1, 0.04, laughs)),
          look: { x: through(t, [0, 0.5], [0.7, 0.7], [1.2, -0.2], [2.35, -0.7]), y: through(t, [0, 0.1], [0.7, 0.7], [1.2, 0], [2.35, -0.5]) },
          raise: 0.5 * laughs + 0.4 * ignores,
          smile: through(t, [0, 0.2], [0.8, 0.5], [1.1, 0.95], [2.35, 0.55]),
          mouth: laughs * mix(0.45, 0.85, Math.abs(sway(t, 2.6)))
        },
        ...holding(t, flaps, laughs)
      },
      HIM
    ).all();
  }
};
/** One hand has the page and does not let go of it. The other one says that it does not matter. */
function holding(t: number, flaps: number, laughs: number): Pick<Stance, 'near' | 'far'> {
  const waves = ease(t, 0.85, 1.15) * (1 - ease(t, 1.85, 2.3));
  return {
    far: { x: PAGE.x - PAGE.half + 16, y: PAGE.top + 4 + breath(t), bend: { x: 0.4, y: 1 }, turn: -4 },
    near: { x: mix(236, 168, waves) + flaps * 15, y: mix(326, 214, waves) + Math.abs(flaps) * 7, bend: { x: -0.6, y: 1 }, turn: laughs * flaps * 24 }
  };
}

// ---------- A voice made out of a text: he plays its lines like strings ----------

const STRINGS = 6;
const LETTERS_IN_A_LINE = 98;
const rowAt = (index: number): number => 92 + index * 35;
interface Strum {
  readonly from: number;
  readonly until: number;
  readonly isDown: boolean;
}
/** Down, up, and down again. */
const STRUMS: readonly Strum[] = [
  { from: 0.3, until: 0.85, isDown: true },
  { from: 1.35, until: 1.9, isDown: false },
  { from: 2.5, until: 3.05, isDown: true }
];
const pluckedBy = ({ from, until, isDown }: Strum, index: number): number => {
  const share = (rowAt(index) - 78) / 208;
  return mix(from, until, isDown ? share : 1 - share);
};
/** The note of each string. */
const TUNED_TO = [0, 2, 3, 5, 7, 8] as const;

const voicing: Scene = {
  lasts: 4.6,
  told: 3.1,
  best: 1.25,
  heard: STRUMS.flatMap((strum) => TUNED_TO.map((take, index) => cue(pluckedBy(strum, index), 'note', { take, level: 0.8 }))),
  draw(pen, t) {
    const size = 1.2;
    const handY = through(t, [0, 78], [0.3, 78], [0.85, 286], [1.35, 286], [1.9, 78], [2.5, 78], [3.05, 286], [3.8, 250]);
    const pluckedAt = (index: number): number => STRUMS.reduce((latest, strum) => {
      const when = pluckedBy(strum, index);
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
      return { x, y: rowAt(index) + wave, size: (isGap ? 2.7 * clamp(much * 1.6) : isOnPaper ? 2 : 2.7 + much * 1) * end, ink: isOnPaper ? 'over' : much > 0.34 ? 'canary' : 'paper' };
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
        hunch: breath(t) * 0.06,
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

// ---------- The same table, later: its light is still in the tweezers ----------

const TABLE_Y = 396;
const HOUSE: Point = { x: 246, y: TABLE_Y };
const HOUSE_SIZE = 0.76;
/** Where he is behind the table, where his hand stopped, and what is in it from there. */
const BEHIND: Point = { x: 556, y: 442 };
const STOPPED: Point = { x: 420, y: 252 };
const PINCHED: Point = { x: -86, y: -44 };

/** One of the ones there is no time to finish: only what it stands on, its wall, and as much paint as somebody got to. */
function unfinished(pen: Pen, id: string, { x, y }: Point, high: number, turn = 0): void {
  const angle = (turn * Math.PI) / 180;
  const up = (over: number, out = 0): Point => ({ x: x + Math.sin(angle) * over + Math.cos(angle) * out, y: y - Math.cos(angle) * over + Math.sin(angle) * out });
  pen.ribbon(`${id}.rock`, [up(1, -21), up(6), up(1, 21)], (along) => 4 + 3 * Math.sin(along * Math.PI), PALE, {}, { pieces: 4 });
  const wall: Cloth = { lit: 'pale', base: 'pale', shade: 'pale', gain: 1.3, least: 0.34 };
  pen.ribbon(id, [up(8), up(8 + high)], (along) => mix(14.5, 10, along), (along) => (along * high > 14 && along * high < 28 ? { lit: 'orange', base: 'red', shade: 'red', least: 0.34 } : wall), {}, { cut: true, pieces: 6 });
}

/** The table, and him behind it with his tweezers, whatever else is going on. Says where the end of them is. */
function atTheTable(pen: Pen, stance: Partial<Stance>, hand0: Point, pinched: Point, veil: Veil): Point {
  const him = body(pen, 'him', { at: BEHIND, size: 1.5, turn: -0.5, near: { x: BEHIND.x - 66, y: 392, bend: { x: 1, y: 0.3 } }, far: { ...hand0, bend: { x: 0.2, y: 1 }, turn: -10 }, ...stance }, HIM);
  behind(
    pen,
    406,
    () => {
      him.torso();
      him.head();
    },
    veil
  );
  table(pen);
  him.nearArm();
  const holds = him.far.hand;
  const tip: Point = { x: holds.x + pinched.x, y: holds.y + pinched.y };
  for (const side of [-1, 1]) pen.line(`tweezers-${side}`, [{ x: holds.x - 12, y: holds.y - 7 }, { x: mix(holds.x, tip.x, 0.6), y: mix(holds.y, tip.y, 0.6) + side * 5 }, { x: tip.x + 4, y: tip.y + side * 1.4 }], { ink: 'pale', size: 1.9, apart: 3.8 });
  him.farArm();
  return tip;
}

const halfway: Scene = {
  lasts: 4.8,
  told: 1.7,
  best: 1.7,
  draw(pen, t) {
    const comes = ease(t, 0, 0.55);
    const caught = ease(t, 0.95, 1.4);
    const veil: Veil = { at: { x: 330, y: 200 }, wide: 472, tall: 268, soft: 0.3 };
    pen.view({ at: { x: 372, y: 220 } });
    pen.veil(veil);
    pen.light({ at: { x: STOPPED.x + PINCHED.x, y: STOPPED.y + PINCHED.y }, reach: 190, near: 0.5, rest: 0.34, dim: 'pale' });
    UNFINISHED.forEach(({ x, high }, index) => unfinished(pen, `old-${index}`, { x, y: TABLE_Y }, high));
    lighthouse(pen, HOUSE, HOUSE_SIZE, 0);
    const tip = atTheTable(
      pen,
      {
        lean: 9,
        hunch: 0.24,
        // He has not been looking at it for a while. Then he sees who is asking.
        head: { turn: mix(-0.62, -0.06, caught), nod: mix(6, -2, caught), tilt: mix(-5, 5, caught) },
        face: { eyes: Math.min(blink(t, 3), 1), look: { x: mix(-0.8, 0, caught), y: mix(0.1, 0, caught) }, brow: mix(0.2, -1, caught), raise: mix(0, 0.9, caught), smile: mix(0, -0.35, caught) }
      },
      { x: mix(STOPPED.x + 26, STOPPED.x, comes), y: mix(STOPPED.y - 12, STOPPED.y, comes) + breath(t, 0.2) * 1.2 },
      PINCHED,
      veil
    );
    glint(pen, 'last', tip, 0.85 + 0.12 * sway(t, 0.8), 'paper', 12);
    // It has been like this for so long that somebody has moved in.
    const roof: Point = { x: HOUSE.x + 9, y: HOUSE.y - 252 * HOUSE_SIZE };
    const rail: Point = { x: HOUSE.x + 24, y: HOUSE.y - 196 * HOUSE_SIZE };
    const wall: Point = { x: HOUSE.x + 20, y: HOUSE.y - 130 * HOUSE_SIZE };
    const grip: Point = { x: tip.x + 36, y: tip.y + 20 };
    const spun = ease(t, 0.3, 0.9);
    const sag = (a: Point, b: Point, down: number) => (share: number): Point => ({ x: mix(a.x, b.x, share), y: mix(a.y, b.y, share) + Math.sin(share * Math.PI) * down });
    const threads = [sag(roof, tip, 11), sag(rail, between(tip, grip, 0.5), 15), sag(wall, grip, 24)];
    const along = [0, 0.2, 0.4, 0.6, 0.8, 1];
    threads.forEach((thread, index) => pen.line(`web-${index}`, along.map(thread), { ink: 'paper', size: 1.5, apart: 4.4, until: spun }));
    [0.22, 0.42, 0.62, 0.82].forEach((share, index) => {
      const [a, b, c] = threads.map((thread) => thread(share));
      if (a !== undefined && b !== undefined && c !== undefined) pen.line(`web-across-${index}`, [a, between(between(a, b, 0.5), { x: a.x + 8, y: a.y }, 0.4), b, between(between(b, c, 0.5), { x: b.x + 8, y: b.y }, 0.4), c], { ink: 'paper', size: 1.2, apart: 4.2, until: ease(t, 0.5 + index * 0.08, 0.95 + index * 0.08) });
    });
    const middle = threads[2]?.(0.5) ?? tip;
    const hangs: Point = { x: middle.x + sway(t, 0.35) * 3, y: middle.y + mix(8, 40, ease(t, 0.7, 2.6)) };
    pen.line('spider.thread', [middle, hangs], { ink: 'paper', size: 1.2, apart: 4 });
    pen.dot('spider', hangs.x, hangs.y + 5, 6.4, 'over');
    pen.specks('spider.legs', 24, (index) => {
      const leg = index % 8;
      const out = 1 + Math.floor(index / 8);
      const side = leg < 4 ? -1 : 1;
      return { x: hangs.x + side * (5 + out * 3.2), y: hangs.y + 5 + ((leg % 4) - 1.5) * 4.2 - (out === 2 ? 3 : 0) + sway(t, 1.6, leg * 0.13) * 0.8, size: 1.7, ink: 'over' };
    });
  }
};

// ---------- Until they noticed he had time: one more, and one more, and one more ----------

const LANDS_IN = 0.46;
const HIGH_EACH = 58;
const EACH_FLOOR = 69;
/** Where each one lands, in this order: from the table up. */
const PILE = [
  [440, 0], [608, 0], [356, 0], [524, 0], [650, 0], [398, 0], [566, 0], [482, 0],
  [461, 1], [587, 1], [377, 1], [629, 1], [419, 1], [545, 1], [503, 1],
  [398, 2], [650, 2], [608, 2]
] as const;
/** When each one is let go. There is less and less time between one and the next. */
const letGo = (index: number): number => 0.12 + 1.95 * (index / (PILE.length - 1)) ** 0.62;

const landsAt = (index: number): number => letGo(index) + LANDS_IN;

const noticed: Scene = {
  lasts: 4.8,
  told: 2.9,
  best: 2.9,
  heard: PILE.map((_, index) => cue(landsAt(index), 'block', { take: 1 + (index % 2), level: 0.8, rate: 0.8 + hashed(index) * 0.45 })),
  draw(pen, t) {
    const jolt = Math.max(...PILE.map((_, index) => swell(t, landsAt(index) - 0.01, landsAt(index) + 0.04, landsAt(index) + 0.2)));
    const first = landsAt(0);
    const buried = ease(t, first, 2.4);
    const startle = swell(t, first - 0.02, first + 0.1, first + 0.5);
    const veil: Veil = { at: { x: 330, y: 170 }, wide: 502, tall: 310, soft: 0.24 };
    pen.view({ at: { x: 372, y: 220 + jolt * 5 } });
    pen.veil(veil);
    pen.light({ at: { x: 0.3, y: -0.9 }, near: 0.56, rest: 0.3 });
    UNFINISHED.forEach(({ x, high }, index) => unfinished(pen, `old-${index}`, { x, y: TABLE_Y - jolt * 3 }, high));
    lighthouse(pen, { x: HOUSE.x, y: HOUSE.y - jolt * 3 }, HOUSE_SIZE, 0);
    // All that is left of him in the end is his eyes, and the hand with the tweezers.
    const shakes = sway(t, 5) * 1.6 * buried;
    const tip = atTheTable(
      pen,
      {
        at: { x: BEHIND.x, y: BEHIND.y + buried * 10 - startle * 10 },
        lean: mix(9, 1, buried),
        hunch: mix(0.24, 0.1, buried),
        head: { turn: through(t, [0, -0.06], [0.3, -0.06], [first, -0.42], [1.1, 0.2], [1.6, -0.3], [2.2, 0]), nod: through(t, [0, -2], [0.25, -12], [first, 6], [1, -14], [1.9, -12], [2.5, 3]), tilt: 3 * sway(t, 1.1) * buried },
        face: { eyes: 1, look: { x: through(t, [0, 0], [first, -0.8], [1.1, 0.7], [1.6, -0.6], [2.3, 0]), y: through(t, [0, 0], [0.3, -0.9], [first, 0.7], [1, -0.9], [1.9, -0.9], [2.5, 0]) }, brow: -1, raise: 1, smile: -0.7, mouth: 0.5 * startle }
      },
      { x: mix(STOPPED.x, 452, buried), y: mix(STOPPED.y, 218, buried) + shakes - startle * 8 },
      { x: mix(PINCHED.x, -34, buried), y: mix(PINCHED.y, -66, buried) },
      veil
    );
    // What he had in them. Nobody is going to miss it.
    const drops = clamp((t - first) / 0.5);
    const let0: Point = drops > 0 ? { x: STOPPED.x + PINCHED.x, y: STOPPED.y + PINCHED.y } : tip;
    glint(pen, 'last', { x: let0.x - drops * 22, y: let0.y + drops * drops * (TABLE_Y - 8 - let0.y) }, 0.85 * (1 - ease(t, first + 0.42, first + 0.62)), 'paper', 12 + drops * 200);
    PILE.forEach(([x, row], index) => {
      const falls = clamp((t - letGo(index)) / LANDS_IN);
      const bounce = Math.sin(clamp((t - landsAt(index)) / 0.16) * Math.PI) * 7;
      const crooked = (hashed(index + 0.7) - 0.5) * (row === 0 ? 5 : 12);
      unfinished(pen, `more-${index}`, { x: x + (hashed(index) - 0.5) * 6, y: mix(-190, TABLE_Y - row * EACH_FLOOR, falls * falls) - bounce }, HIGH_EACH, crooked + (1 - falls) * (index % 2 === 0 ? 16 : -14));
    });
    pen.specks('dust', 60, (index) => {
      const one = index % PILE.length;
      const [x, row] = PILE[one] ?? PILE[0];
      const life = clamp((t - landsAt(one)) / 0.5);
      if (life <= 0 || life >= 1) return null;
      const side = index % 2 === 0 ? 1 : -1;
      return { x: x + side * (18 + thrown(life, 0, 1) * (14 + hashed(index) * 26)), y: TABLE_Y - row * EACH_FLOOR - thrown(life, 0, 1) * hashed(index + 0.3) * 16, size: 2.6 * (1 - life), ink: 'paper' };
    });
  }
};

export const HIGH = { proud, naming, juggling, polished, details, halfway, noticed, sharing, signing, unread, voicing };
