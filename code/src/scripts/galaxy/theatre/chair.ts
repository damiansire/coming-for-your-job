// The turn of the talk: he asks for things the way somebody used to ask him, and his chair grows while he does.

import type { Point } from '../shapes';
import { ANIMATOR, blink, body, breath, CANARY, COWORKER, DARK, HIM, MANAGER, ORANGE, PALE, PAPER, RED, SKIN, STANDING, type Look, type Stance } from './cast';
import { behind, chair, DESK_Y, floor, FLOOR, office, seatedAt, sitting } from './desk';
import { standing } from './gait';
import { cue, cues, every } from './heard';
import type { Cloth, Form, Pen, Scene, State } from './pen';
import { bar, between, box, from, hand, herHand, sideLaptop, tipOf } from './props';
import { ball, clock, glint, question, rays, ring, SHEET_OF_PAPER } from './things';
import { clamp, ease, hashed, mix, settle, sway, swell, through } from './time';

/** The same sheet in smaller: one frame of many. */
const FRAME: Form = { ...SHEET_OF_PAPER, fine: 0.9 };

/** What somebody draws with, held by whoever has this hand. */
function pencil(pen: Pen, id: string, tip: Point, away: Point, long = 34): void {
  const goes = Math.atan2(away.y, away.x);
  pen.ribbon(id, [tip, { x: tip.x + Math.cos(goes) * long, y: tip.y + Math.sin(goes) * long }], (along) => mix(1.2, 3.4, clamp(along * 4)), CANARY, {}, { pieces: 4, fine: 1.3, cut: true });
}

// ---------- What she has left to do: it gets to her already drawn, and she mends it ----------

/** How far from the rubber she holds it. */
const HELD = 62;
/** A pencil that is only used by its other end: the point is new, and the rubber is worn down to the tin. */
function rubber(pen: Pen, id: string, tip: Point, goes: number): void {
  const on = (along: number): Point => from(tip, goes, along);
  bar(pen, `${id}.rubber`, tip, on(5), 5, RED, {}, { fine: 1.8 });
  bar(pen, `${id}.wood`, on(18), on(80), 4.6, CANARY, {}, { fine: 1.3 });
  pen.ribbon(`${id}.cone`, [on(80), on(93)], (along) => mix(4.6, 2, along), PAPER, {}, { cut: true, pieces: 3, fine: 1.6 });
  bar(pen, `${id}.lead`, on(93), on(98), 2.2, DARK, {}, { fine: 1.8 });
  bar(pen, `${id}.tin`, on(5), on(18), 5.8, DARK, {}, { fine: 1.8 });
}

/** On the sheet: how far under its middle the floor is, how big the ball, and how far off that floor it gets to her. */
const DRAWN = { floor: 40, ball: 0.76, floats: 17 } as const;
/** The middle of the ball, this high over where it should be, 0 to 1. */
const ballOn = ({ x, y }: Point, high: number): Point => ({ x, y: y + DRAWN.floor - 25 * DRAWN.ball - high * DRAWN.floats });

function drawnSheet(pen: Pen, id: string, at: Point & { readonly turn: number }, high: number, shown: number, rubbed = 0): void {
  const end = (side: 1 | -1): Point => from({ x: at.x, y: at.y + DRAWN.floor }, at.turn, side * 38);
  pen.form(`${id}.sheet`, SHEET_OF_PAPER, at, { shown });
  pen.line(`${id}.floor`, [end(-1), end(1)], { ink: 'over', size: 1.9, apart: 4.4, shown });
  // Up there it looks at how far down the floor is.
  ball(pen, `${id}.ball`, ballOn(at, high), shown > 0.5 ? DRAWN.ball : 0, 0, { x: 0.5 * (1 - high), y: mix(-0.5, 1, high) }, 1, { shown: 1 - 0.8 * rubbed, loose: 5 * rubbed });
}

// ---------- Somebody works, and somebody else is over their shoulder ----------

/** How many times in a second his hand comes down on the back of the chair, and what that sounds like. */
const PATS = 2.2;
const patsUntil = (first: number, last: number) => cues(every(1 / PATS, (first + 0.5) / PATS, last), 'land', { level: 0.7, rate: 1.3 });
/** When each question comes up. */
const ASKS = [0.35, 1.05, 1.75] as const;

/**
 * Both scenes have the same desk, the same clock and the same place behind the chair. The first time he is the one who
 * sits, with his manager behind him. The second time he is the one who stands there.
 */
const overTheShoulder = (sits: Look, stands: Look, isHis: boolean): Scene => ({
  lasts: 4.6,
  told: 2.6,
  best: isHis ? 1.5 : 1.7,
  heard: isHis ? [...patsUntil(1, 4.6), ...cues(ASKS, 'pop')] : patsUntil(0, 1.1),
  draw(pen, t) {
    const seat = 420;
    const taps = Math.max(0, sway(t, PATS)) * (isHis ? ease(t, 0.3, 0.5) : 1 - ease(t, 0.95, 1.2));
    // What he needs is what is on the sheet. Then he looks at what time it is.
    const points = isHis ? 0 : ease(t, 1.1, 1.4) * (1 - ease(t, 2.05, 2.4));
    const looks = isHis ? 0 : ease(t, 2.05, 2.45);
    const sinks = isHis ? 0.5 + 0.5 * ease(t, 0.8, 1.8) : ease(t, 1.7, 2.5);
    pen.light({ at: { x: 250, y: 90 }, reach: 460, near: 0.6, rest: 0.3 });
    floor(pen, 'floor', FLOOR + 6, 350, 300);
    clock(pen, 'clock', { x: 168, y: 84 }, 1.04, 1 + (isHis ? 1.6 : 0.5) * t);
    // Whoever is in a hurry, behind the chair.
    const size = 1.2;
    const sheet = { x: 290, y: 224, turn: -6 };
    const legs = standing(isHis ? 546 : 526, FLOOR, size, 17, -1);
    const says = Math.max(0, sway(t, 3.4)) * mix(0.8, 0.25, looks);
    const over = body(
      pen,
      'over',
      {
        ...legs,
        size,
        turn: -0.52,
        lean: mix(15, 9, looks) + taps * 2 + points * 9,
        head: { turn: mix(-0.56, -0.4, looks) + points * 0.46, nod: mix(6, 20, looks) - taps * 3, tilt: mix(-5, 4, looks) },
        face: { eyes: blink(t, 4), look: { x: -0.8, y: mix(0.4, 0.9, looks) }, brow: isHis ? 0.5 : mix(-0.7, 0.4, looks), raise: isHis ? 0.7 : 0.3, smile: isHis ? 0.1 : mix(0.5, -0.2, looks), mouth: says },
        near: isHis ? { x: legs.at.x - 40, y: legs.at.y - 118, bend: { x: 0.8, y: 1 }, turn: -30 } : { x: mix(legs.at.x + 26, legs.at.x - 52, looks), y: mix(legs.at.y + 4, legs.at.y - 74, looks), bend: { x: 0.8, y: 1 }, turn: -20 * looks },
        far: { x: mix(seat + 12, sheet.x + 62, points), y: mix(226 - taps * 14, 204, points), bend: { x: 0.2, y: 1 }, turn: mix(30, 0, points) }
      },
      stands
    );
    over.farLeg();
    over.nearLeg();
    over.torso();
    over.head();
    // Somebody is asking him, too.
    if (isHis) pen.ribbon('phone', [{ x: over.near.hand.x + 7, y: over.near.hand.y - 20 }, { x: over.near.hand.x - 5, y: over.near.hand.y + 13 }], 6.4, RED, {}, { pieces: 3 });
    over.nearArm();
    if (!isHis) pen.ribbon('watch', [between(over.near.hand, over.near.elbow, 0.2), between(over.near.hand, over.near.elbow, 0.36)], 9, CANARY, {}, { cut: true, pieces: 3 });
    office(pen, seat);
    const works = 1 - sinks * 0.6;
    // She stops while his hand is in the way.
    const stops = ease(t, 0.9, 1.2) * (1 - ease(t, 2.3, 2.7));
    const rubs: Point = { x: mix(sheet.x + sway(t, 3.2) * 12 * works, 318, stops), y: mix(ballOn(sheet, 1).y - 2, 270, stops) };
    const goes = mix(-12, -6, stops);
    const who = body(
      pen,
      'sits',
      sitting(seat, t, {
        lean: isHis ? mix(9, 20, sinks) : 13,
        hunch: mix(0.2, isHis ? 0.62 : 0.5, sinks) + taps * 0.05,
        head: { turn: isHis ? -0.52 : through(t, [0, -0.5], [0.5, -0.2], [1.2, -0.2], [1.8, -0.55]), nod: mix(isHis ? 6 : 2, 20, sinks) + taps * 3, tilt: isHis ? 0 : through(t, [0, 0], [0.5, 8], [1.2, 8], [1.8, -4]) },
        face: {
          eyes: isHis ? mix(blink(t, 3), 0.5, swell(t, 0.7, 1.1, 2.6)) : Math.min(blink(t, 3), mix(1, 0.6, sinks)),
          look: { x: isHis ? through(t, [0, -0.7], [0.7, 0.8], [2.2, 0.8], [2.6, -0.7]) : through(t, [0, -0.6], [0.4, 0.8], [1.2, 0.8], [1.8, -0.7]), y: isHis ? -0.5 : through(t, [0, 0.3], [0.4, -0.7], [1.2, -0.7], [1.8, 0.6]) },
          brow: isHis ? 0.6 : -0.8,
          raise: isHis ? 0 : swell(t, 0.2, 0.6, 1.6),
          smile: isHis ? -0.7 : through(t, [0, 0], [0.6, 0.6], [1.3, 0.5], [2, -0.7])
        },
        near: isHis ? { x: 322 + sway(t, 3.1) * 3, y: DESK_Y - 8, turn: 8 } : { ...from(rubs, goes, HELD), bend: { x: 0.3, y: 1 } },
        far: { x: 306 + sway(t, 2.7, 0.3) * 3, y: DESK_Y - 9, turn: 8 }
      }),
      sits
    );
    seatedAt(who, () => {
      if (isHis) {
        sideLaptop(pen, 'laptop', { x: 236, y: DESK_Y - 10 }, 1, 1.12);
        return;
      }
      drawnSheet(pen, 'now', sheet, 1, 1, 0.35 * works * (1 - stops));
      rubber(pen, 'pencil', rubs, goes);
    });
    // The hand that will not stay still, over everything.
    over.farArm();
    if (!isHis) pen.ribbon('finger', [{ x: over.far.hand.x - 8, y: over.far.hand.y + 1 }, { x: over.far.hand.x - 37, y: over.far.hand.y + 8 }], 4.4, SKIN, { shown: points }, { pieces: 3, fine: 1.4 });
    for (const [index, starts] of ASKS.entries()) {
      const life = isHis ? t - starts : -1;
      question(pen, `asks-${index}`, { x: 452 - index * 70, y: 62 - (index % 2) * 9 - clamp(life) * 5 }, 38, clamp(life / 0.28) * (life > 0 ? 1 : 0));
    }
  }
});

const hurrying = overTheShoulder(HIM, MANAGER, true);
const patting = overTheShoulder(ANIMATOR, HIM, false);

// ---------- How it is made does nothing for him ----------

/** How high the ball is on each frame of its jump, 0 to 1. */
const highOn = (frame: number): number => Math.abs(Math.sin((((frame % 8) + 8) % 8) * (Math.PI / 8)));

/** How many of them go by in a second. */
const SHEETS = 0.82;

const yawning: Scene = {
  lasts: 5,
  told: 2.6,
  best: 1.7,
  heard: cues(every(1 / SHEETS, 1 / SHEETS, 5), 'page', { level: 0.5 }),
  draw(pen, t) {
    const yawn = swell(t, 0.7, 1.45, 2.5);
    const size = 1.46;
    pen.light({ at: { x: 0.2, y: -0.9 }, near: 0.6, rest: 0.34 });
    // Frame after frame, each one a bit further on. They go by in front of him.
    const gone = t * SHEETS;
    const first = Math.floor(gone);
    for (let slot = 0; slot < 6; slot += 1) {
      // Each sheet keeps its name on its whole way, and takes it again once it is out of sight on the other side.
      const frame = first + 1 + ((((slot - first - 1) % 6) + 6) % 6);
      const x = -66 + (frame - gone) * 146;
      const place: Point = { x, y: 92 + Math.sin(x / 90) * 5 };
      const there = clamp((x + 60) / 60) * clamp((760 - x) / 60);
      pen.form(`frame-${slot}`, FRAME, { ...place, size: 0.98, turn: sway(t, 0.3, slot * 0.2) * 1.6 }, { shown: there });
      ball(pen, `ball-${slot}`, { x, y: place.y + 34 - highOn(frame) * 66 }, 0.6 * there, 0, { x: 0.4, y: 0 });
    }
    const him = body(
      pen,
      'him',
      {
        at: { x: 356, y: 452 },
        size,
        turn: -0.14,
        lean: 5,
        hunch: 0.34 - yawn * 0.2,
        head: { turn: through(t, [0, -0.3], [0.6, -0.2], [2.4, -0.1], [3.2, 0.36], [5, 0.3]), nod: mix(6, -13, yawn), tilt: mix(15, 5, yawn) },
        face: { eyes: Math.min(mix(0.5, 0.04, ease(yawn, 0.25, 0.7)), 0.5), look: { x: 0, y: -0.4 }, brow: -0.2, raise: 0.6 * yawn, smile: -0.25, mouth: yawn },
        near: { x: mix(404, 372, yawn), y: mix(330, 316, yawn), bend: { x: 1, y: 0.5 }, turn: -60 },
        far: { x: 286, y: 396, bend: { x: -1, y: 0.4 }, turn: 10 }
      },
      HIM
    );
    behind(pen, 410, () => {
      him.torso();
      him.head();
    });
    pen.ribbon('table', [{ x: 60, y: 408 }, { x: 600, y: 408 }], 9, ORANGE, {}, { pieces: 6 });
    him.farArm();
    him.nearArm();
  }
};

const SPARE = Array.from({ length: 9 }, (_, index) => ({ x: 40 + ((index * 233) % 590), late: hashed(index + 3) * 0.7, spin: (hashed(index + 7) - 0.5) * 220, size: 0.5 + hashed(index) * 0.16 }));

const keeping: Scene = {
  lasts: 4.4,
  told: 2.3,
  best: 1.8,
  heard: [cue(0.1, 'page', { take: 3 }), cue(1, 'note', { take: 7 }), cue(1.09, 'note', { take: 9 })],
  draw(pen, t) {
    // All of them fall, and he only has eyes for the last one.
    const lifts = settle(t, 0.35, 1.05, 1);
    const shines = ease(t, 0.85, 1.3);
    const size = 1.26;
    const legs = standing(248, FLOOR, size, 18);
    const holds: Point = { x: mix(338, 404, lifts), y: mix(262, 176, lifts) };
    pen.light({ at: { x: 0.5, y: -0.8 }, near: 0.7, rest: mix(0.26, 0.36, shines) });
    rays(pen, 'shine', holds, 86, 214, t, shines, 14);
    floor(pen, 'floor', FLOOR + 6, 330, 310);
    SPARE.forEach(({ x, late, spin, size: small }, index) => {
      // Each one goes down in the air from side to side, and lies down when it lands.
      const life = clamp((t - late * 0.8) / 1.5);
      const lies = ease(life, 0.7, 1);
      const turn = ((spin * (1 - life)) / 180) * Math.PI;
      const middle: Point = { x: x + Math.sin(life * 6 + index) * 22 * (1 - life), y: mix(-70, FLOOR + 1 + (index % 3) * 6, life * life * 0.4 + life * 0.6) };
      const long = 58 * small;
      pen.ribbon(`spare-${index}`, [from(middle, (turn * 180) / Math.PI + 180, long), from(middle, (turn * 180) / Math.PI, long)], mix(44 * small, 3.4, lies), PAPER, { shown: ease(life, 0, 0.12) }, { cut: true, pieces: 3 });
    });
    const him = body(
      pen,
      'him',
      {
        ...legs,
        size,
        turn: 0.5,
        lean: mix(9, -4, lifts),
        hunch: breath(t) * 0.06,
        head: { turn: 0.55, nod: mix(12, -9, lifts), tilt: 3 * sway(t, 0.4) },
        face: { eyes: blink(t, 5), look: { x: 0.8, y: mix(0.4, -0.3, lifts) }, raise: 0.7 * shines, smile: mix(0.2, 1, shines), mouth: 0.4 * swell(t, 0.9, 1.3, 2.2) },
        near: { x: holds.x - 46, y: holds.y + 40, bend: { x: -0.2, y: 1 } },
        far: { x: holds.x - 46, y: holds.y - 6, bend: { x: 0.2, y: 1 } }
      },
      HIM
    );
    him.legs();
    him.farArm();
    him.torso();
    him.head();
    pen.form('last', SHEET_OF_PAPER, { ...holds, size: 1.12, turn: sway(t, 0.5) * 2 });
    ball(pen, 'ball', { x: holds.x, y: holds.y + 10 - Math.abs(sway(t, 0.8)) * 26 * shines }, 1.2, 0, { x: -0.9, y: 0.1 }, blink(t, 2));
    him.nearArm();
    ring(pen, 'done', holds, clamp((t - 1) / 1), 240, 'canary', 60);
  }
};

// ---------- Who did care: whoever sat there, and now whoever sits here ----------

const FRIEND: Look = { hair: 'long', hairCloth: DARK, shirt: PALE, legs: DARK, shoes: PAPER, sleeve: 0.42 };

/** How many times in a second the ball is on the desk. */
const JUMPS = 1.5;

const laughing: Scene = {
  lasts: 6.4,
  told: 4.7,
  best: 1.5,
  heard: cues(every(1 / JUMPS, 4, 6.4), 'ball', { level: 0.7 }),
  draw(pen, t) {
    const [seat, beside] = [396, 552];
    // First he reads it alone, and smiles. Then somebody else sees why.
    const changes = clamp((t - 2.5) / 0.9);
    const first = swell(t, 0.75, 1.15, 2.6);
    const second = swell(t, 3.35, 3.8, 5.9);
    const laugh = (much: number, phase: number): number => Math.max(0, sway(t, 2.6, phase)) * much;
    const pats = ease(t, 0.7, 1);
    const patsToo = ease(t, 3.5, 3.8);
    pen.light({ at: { x: 330, y: -30 }, reach: 560, near: 0.55, rest: 0.34 });
    floor(pen, 'floor', FLOOR + 6, 380, 300);
    chair(pen, 'other', beside);
    const leaves: State = { blown: changes, wind: { x: 60, y: -230 }, loose: 0.7 * changes };
    const comes: State = { shown: ease(t, 2.9, 3.5) };
    const besideThem = (id: string, look: Look, much: number, arrives: number, state: State): ReturnType<typeof body> =>
      body(
        pen,
        id,
        sitting(beside, t, {
          turn: -0.5,
          lean: mix(-4, -15, arrives) + laugh(much, 0.1) * 6,
          head: { turn: -0.52, nod: mix(4, -9, much) - laugh(much, 0.1) * 8, tilt: -6 * much },
          face: { eyes: mix(blink(t, 4), 0.05, ease(much, 0.4, 0.9)), look: { x: -0.8, y: 0.3 }, raise: 0.5, smile: mix(0.3, 1, much), mouth: 0.8 * much },
          near: { x: beside - 34, y: 306, turn: -20 },
          far: { x: mix(beside - 50, seat + 56, arrives), y: mix(300, 214, arrives) + laugh(much, 0.1) * 5, bend: { x: 0.2, y: 1 }, turn: -20 }
        }),
        look,
        state
      );
    const seatedThere = (id: string, look: Look, much: number, state: State): ReturnType<typeof body> =>
      body(
        pen,
        id,
        sitting(seat, t, {
          turn: -0.56,
          lean: 5 + laugh(much, 0) * 6,
          hunch: 0.16,
          head: { turn: mix(-0.56, -0.3, much), nod: mix(7, -8, much) - laugh(much, 0) * 8, tilt: 6 * much },
          face: { eyes: mix(blink(t, 5), 0.05, ease(much, 0.5, 0.95)), look: { x: -0.8, y: 0.3 }, raise: 0.5, smile: mix(0.6, 1, much), mouth: 0.75 * much },
          near: { x: mix(seat - 66, 306, 0.7), y: DESK_Y - 12, turn: 10 },
          far: { x: 296, y: DESK_Y - 13, turn: 10 }
        }),
        look,
        state
      );
    const backRow = (who: ReturnType<typeof body>): void => {
      who.farLeg();
      who.nearLeg();
      who.torso();
      who.head();
      who.nearArm();
    };
    const friend = besideThem('friend', COWORKER, first, pats, leaves);
    const pal = besideThem('pal', FRIEND, second, patsToo, comes);
    backRow(friend);
    backRow(pal);
    office(pen, seat);
    const him = seatedThere('him', HIM, first, leaves);
    const her = seatedThere('her', ANIMATOR, second, comes);
    const front = (who: ReturnType<typeof body>): void => {
      who.farLeg();
      who.nearLeg();
      who.farArm();
      who.torso();
      who.head();
    };
    front(him);
    front(her);
    sideLaptop(pen, 'laptop', { x: 236, y: DESK_Y - 10 }, 1, 1.12, 1, leaves);
    // The line that made them laugh goes up from his screen. What makes the other two laugh jumps on the same desk.
    const code = ease(t, 0.15, 0.7) * (1 - ease(t, 2.3, 2.7));
    pen.line('joke-a', [{ x: 116, y: 150 }, { x: 214, y: 150 }], { ink: 'canary', size: 3.6 * code, apart: 6, until: ease(t, 0.15, 0.6) });
    pen.line('joke-b', [{ x: 138, y: 172 }, { x: 254, y: 172 }], { ink: 'paper', size: 3.6 * code, apart: 6, until: ease(t, 0.35, 0.8) });
    pen.line('joke-c', [{ x: 116, y: 194 }, { x: 166, y: 194 }], { ink: 'orange', size: 3.6 * code, apart: 6, until: ease(t, 0.55, 0.95) });
    const jumps = Math.abs(sway(t, JUMPS / 2));
    const flat = clamp(1 - jumps * 5) * ease(t, 3.5, 3.6);
    ball(pen, 'ball', { x: 214, y: DESK_Y - 30 - jumps * 108 + flat * 6 }, ease(t, 3.05, 3.5), flat, { x: 0.8, y: -0.2 }, blink(t, 1));
    him.nearArm();
    her.nearArm();
    friend.farArm();
    pal.farArm();
  }
};

// ---------- She used to draw it. Now it gets to her already drawn, and she mends it ----------

/** When the first one is on her desk, how long she has with each, how long it takes to come down, when she starts to rub, and until when they come. */
const MENDS = { first: 1.35, each: 2.3, falls: 0.5, rubs: 0.45, last: 10.5 } as const;
const MENDED: Point = { x: 274, y: 224 };
const CRUMBS = { all: 110, before: 34, each: 17 } as const;

const mending: Scene = {
  lasts: MENDS.last,
  told: 4.6,
  best: 1.75,
  heard: [...cues(every(MENDS.each, MENDS.first, MENDS.last), 'page', { level: 0.7 }), ...cues(every(MENDS.each, MENDS.first + MENDS.rubs, MENDS.last), 'rub', { level: 0.8 })],
  draw(pen, t) {
    const [seat, beside] = [402, 562];
    // The one she laughed with goes, and so does what they laughed at. Her desk stays.
    const alone = ease(t, 0.15, 0.95);
    const closer = ease(t, 0.8, 1.9);
    pen.view({ at: { x: mix(330, 318, closer), y: mix(220, 226, closer) }, zoom: mix(1, 1.08, closer) });
    pen.light({ at: { x: 300, y: -30 }, reach: 560, near: 0.55, rest: 0.34 });
    floor(pen, 'floor', FLOOR + 6, 380, 300);
    chair(pen, 'other', beside);
    const pal = body(
      pen,
      'pal',
      sitting(beside, t, {
        turn: -0.5,
        lean: -4,
        head: { turn: -0.52, nod: 2 },
        face: { eyes: blink(t, 4), look: { x: -0.8, y: 0.3 }, raise: 0.4, smile: 0.7 },
        near: { x: beside - 34, y: 306, turn: -20 },
        far: { x: beside - 50, y: 300, bend: { x: 0.2, y: 1 }, turn: -20 }
      }),
      FRIEND,
      { blown: alone, wind: { x: 70, y: -230 }, loose: 0.7 * alone }
    );
    seatedAt(pal, () => undefined);
    office(pen, seat);
    // Which sheet it is, and how long it has been there.
    const sheet = Math.floor((t - MENDS.first + MENDS.falls) / MENDS.each);
    const since = t - MENDS.first - sheet * MENDS.each;
    const isThere = sheet >= 0;
    const up = 1 - ease(since, -MENDS.falls, 0);
    const high = 1 - ease(since, 0.85, 1.3);
    const rubs = isThere ? swell(since, MENDS.rubs, MENDS.rubs + 0.4, 1.35) : 0;
    const at = { x: MENDED.x - up * 120, y: MENDED.y - up * 150, turn: sheet % 2 === 0 ? -4 : 2 };
    const before = { ...MENDED, turn: sheet % 2 === 0 ? 2 : -4 };
    // Her hand goes to the ball with the rubber, and stays out of the way of whatever is coming down.
    const works = isThere ? ease(since, 0.2, MENDS.rubs) * (1 - ease(since, 1.4, 1.7)) : 0;
    const target = ballOn(MENDED, high);
    const tip: Point = { x: mix(310, target.x + sway(t, 3.6) * 13 * rubs, works), y: mix(270, target.y - 2, works) };
    const goes = mix(-6, -12, works);
    const holds = from(tip, goes, HELD);
    const turnsBack = through(t, [0, 0.4], [0.5, 1], [0.95, 1], [1.45, 0]);
    const her = body(
      pen,
      'her',
      sitting(seat, t, {
        turn: -0.56,
        lean: mix(12, 3, turnsBack),
        hunch: mix(0.24, 0.14, turnsBack),
        head: { turn: mix(-0.56, -0.1, turnsBack), nod: mix(7, 0, turnsBack) - (isThere && sheet > 0 ? 9 * swell(since, -0.6, -0.1, 0.4) : 0), tilt: mix(-3, 5, turnsBack) },
        face: {
          eyes: Math.min(blink(t, 5), mix(0.76, 1, turnsBack)),
          look: { x: mix(-0.8, 0.8, turnsBack), y: mix(0.7, 0.1, turnsBack) },
          brow: -0.6,
          raise: 0.4 * turnsBack,
          smile: through(t, [0, 0.8], [0.5, 0.6], [1.2, -0.35], [3.2, -0.55])
        },
        near: { ...holds, bend: { x: 0.3, y: 1 } },
        far: { x: 322, y: DESK_Y - 13, turn: 10 }
      }),
      ANIMATOR
    );
    const jumps = Math.abs(sway(t, JUMPS / 2, 0.25));
    seatedAt(her, () => {
      ball(pen, 'ball', { x: 214, y: DESK_Y - 30 - jumps * 108 }, 1 - ease(t, 0.3, 0.8), 0, { x: 0.8, y: -0.2 });
      drawnSheet(pen, 'before', before, 0, sheet > 0 ? 1 : 0);
      drawnSheet(pen, 'now', at, high, isThere ? clamp((since + MENDS.falls - 0.05) / 0.2) : 0, rubs);
      // Whoever draws them lets go of each one, and goes for the next.
      const lifts = !isThere ? 1 : since < 0 ? up : ease(since, 0.12, 0.8);
      herHand(pen, 'hand', { at: { x: MENDED.x - 94 - lifts * 120, y: MENDED.y - 112 - lifts * 150 }, turn: 42, size: 1.24, curl: [0.2, 0.26, 0.32, 0.38], thumb: mix(0.3, 0.7, lifts), spread: 0.7, arm: [{ x: -90, y: -110 }] }, t, { shown: ease(lifts, 1, 0.8) });
      // Everything she has rubbed out so far.
      pen.specks('crumbs', CRUMBS.all, (index) => {
        if (index > CRUMBS.before + (isThere ? (sheet + ease(since, MENDS.rubs, 1.4)) * CRUMBS.each : 0)) return null;
        const out = hashed(index + 0.3) + hashed(index + 0.7) - 1;
        return { x: MENDED.x + 46 + out * 46, y: DESK_Y - 7 - hashed(index) * 15 * (1 - Math.abs(out)), size: 1.5 + hashed(index + 0.5), ink: index % 4 === 0 ? 'orange' : 'red' };
      });
      rubber(pen, 'pencil', tip, goes);
    });
  }
};

// ---------- He says what she is to the sky, and it is she who hears it ----------

/** She stops, looks up at him, and goes back to it before he turns around. */
const HEARS = { from: 0.75, until: 1.35, back: 3.3 } as const;

const insisting: Scene = {
  lasts: 4.6,
  told: 2.2,
  best: 2,
  draw(pen, t) {
    pen.light({ at: { x: 470, y: -40 }, reach: 640, near: 0.6, rest: 0.32 });
    // She is farther back, at the same desk.
    pen.view({ at: { x: 500, y: 176 }, zoom: 0.66 });
    const seat = 404;
    floor(pen, 'behind', FLOOR + 6, 330, 250);
    office(pen, seat);
    const hears = ease(t, HEARS.from, HEARS.until) * (1 - ease(t, HEARS.back, HEARS.back + 0.5));
    const stops = ease(t, 0.55, 0.8) * (1 - ease(t, HEARS.back + 0.4, HEARS.back + 0.6));
    const target = ballOn(MENDED, 0.6);
    const tip: Point = { x: mix(target.x + sway(t, 3.6) * 13, 306, stops), y: mix(target.y - 2, 268, stops) };
    const goes = mix(-12, -6, stops);
    const her = body(
      pen,
      'her',
      sitting(seat, t, {
        turn: -0.56,
        lean: mix(12, 1, hears),
        hunch: mix(0.24, 0.12, hears),
        head: { turn: mix(-0.56, 0.42, hears), nod: mix(7, -3, hears), tilt: mix(-3, 4, hears) },
        face: { eyes: Math.min(blink(t, 5), mix(0.76, 1, hears)), look: { x: mix(-0.8, 0.8, hears), y: mix(0.7, -0.2, hears) }, brow: -0.6, raise: 0.6 * hears, smile: mix(-0.5, -0.1, hears) },
        near: { ...from(tip, goes, HELD), bend: { x: 0.3, y: 1 } },
        far: { x: 304, y: DESK_Y - 13, turn: 10 }
      }),
      ANIMATOR
    );
    seatedAt(her, () => {
      drawnSheet(pen, 'now', { ...MENDED, turn: -4 }, 0.6, 1, 0.3 * (1 - stops));
      rubber(pen, 'pencil', tip, goes);
    });
    // Him, in front, as he stood when he said what he is.
    pen.view({});
    floor(pen, 'floor', FLOOR + 12, 470, 190);
    const size = 1.34;
    const proud = settle(t, 0.1, 0.6, 1.6);
    const turns = ease(t, HEARS.back + 0.55, HEARS.back + 1.15);
    const chest = breath(t, 0.28);
    const hips: Point = { x: 470, y: FLOOR + 6 - STANDING * size };
    const onHip = (side: number): Point => ({ x: hips.x + side * mix(30, 45, proud) * size, y: hips.y - mix(2, 14, proud) * size });
    body(
      pen,
      'him',
      {
        at: hips,
        size,
        turn: 0.12,
        lean: -3 * proud,
        head: { turn: mix(0.34, -0.34, turns), nod: mix(4, mix(-13, 2, turns), proud), tilt: chest * 0.6 },
        face: { eyes: blink(t, 2) * mix(1, 0.88, proud), look: { x: mix(0.5, -0.8, turns), y: mix(-0.8, 0.2, turns) }, smile: mix(0, 0.6, proud), raise: 0.5 * proud, mouth: 0.4 * Math.max(0, sway(t, 3.1)) * (1 - ease(t, 0.75, 0.95)) },
        near: { ...onHip(-1), bend: { x: -1, y: 0.1 }, turn: 60 * proud },
        far: { ...onHip(1), bend: { x: 1, y: 0.1 }, turn: -60 * proud },
        nearFoot: { x: 445, y: FLOOR - 9 },
        farFoot: { x: 494, y: FLOOR - 9 }
      },
      HIM
    ).all();
  }
};

// ---------- She may have one. Not two ----------

const PURSE: Form = {
  box: { left: -62, top: -58, width: 124, height: 120 },
  pieces: [
    { d: 'M-22 -34 C-56 -16 -62 24 -46 46 C-34 60 34 60 46 46 C62 24 56 -16 22 -34Z', cloth: { lit: 'canary', base: 'orange', shade: 'red', least: 0.34 } },
    { d: box(-27, -46, 54, 15, 7), cloth: PAPER, round: 5 }
  ]
};

const rationing: Scene = {
  lasts: 4.8,
  told: 2.9,
  best: 1,
  heard: [cue(0.94, 'coin'), cue(2.5, 'coin', { level: 0.6 })],
  draw(pen, t) {
    const purse: Point = { x: 548, y: 236 };
    const palm: Point = { x: 226, y: 300 + sway(t, 0.3) * 3 };
    // One. Another one, and he thinks better of it.
    const first = ease(t, 0.15, 0.72);
    const goes = ease(t, 1.1, 1.56);
    const takes = ease(t, 1.86, 2.4);
    const second = goes * (1 - takes);
    const isFirst = t < 1.04;
    const out = isFirst ? first * (1 - ease(t, 0.76, 1.02)) : second;
    pen.veil({ at: { x: 330, y: 220 }, wide: 420, tall: 270, soft: 0.3 });
    pen.light({ at: { x: palm.x + 20, y: palm.y - 70 }, reach: 380, near: 0.6, rest: 0.36 });
    herHand(pen, 'her', { at: { x: palm.x - 92, y: palm.y + 58 }, turn: -26, size: 1.9, curl: [0.3 - second * 0.1, 0.34, 0.4, 0.46], thumb: 0.85, flip: false, spread: 0.9, arm: [{ x: -110, y: 430 }] }, t);
    glint(pen, 'kept', { x: palm.x + 8, y: mix(palm.y - 84, palm.y - 22, ease(t, 0.7, 0.94)) }, t < 0.7 ? 0 : 1.25 + 0.14 * sway(t, 0.8), 'canary', t * 24);
    pen.form('purse', PURSE, { ...purse, size: 1.12, turn: 6 + swell(t, 2.3, 2.5, 2.9) * -7 });
    const grip: Point = { x: mix(purse.x - 20, palm.x + 14, out), y: mix(purse.y - 74, palm.y - 78, out) - Math.sin(out * Math.PI) * 30 };
    // Pinched between his first finger and his thumb, so the hand goes where the star is.
    const pinch = { turn: 138, size: 1.5, curl: [0.52, 0.66, 0.8, 0.9], flip: true, spread: 0.6 } as const;
    const reach = tipOf({ at: { x: 0, y: 0 }, ...pinch });
    const wrist: Point = { x: grip.x - reach.x + 4, y: grip.y - reach.y - 8 };
    const isHeld = isFirst ? t < 0.7 : t > 1.06 && t < 2.5;
    hand(
      pen,
      'his',
      {
        at: wrist,
        ...pinch,
        thumb: 0.34,
        arm: [{ x: wrist.x + 200, y: wrist.y - 190 }, { x: wrist.x + 90, y: wrist.y - 86 }],
        holds: () => glint(pen, 'held', grip, isHeld ? 1.2 : 0, 'canary', t * 30)
      },
      SKIN,
      {},
      PALE
    );
    pen.specks('saved', 26, (index) => {
      const twinkles = 0.5 + 0.5 * sway(t, 0.7 + hashed(index) * 0.6, hashed(index + 0.4));
      return { x: purse.x - 34 + hashed(index + 0.2) * 68, y: purse.y - 58 - hashed(index + 0.7) * 20, size: 1.6 + twinkles * 1.9, ink: index % 3 === 0 ? 'paper' : 'canary' };
    });
  }
};

// ---------- How much longer? His chair grows, and he is the last to notice ----------

/** When it grows, and how much of the way it is by then. */
const GROWS = [1.2, 2.6, 4.2, 6.4, 8.8, 11.2] as const;
const grownAt = (t: number): number => GROWS.reduce((sum, at) => sum + settle(t, at, at + 0.55, 1.9), 0) / GROWS.length;
/** How long she takes with each frame. */
const EACH = 1.55;
/** His fingers, over and over. */
const DRUMS = 0.86;
/** How long her hand takes to stop, in the middle of whatever it was drawing. */
const REST = 0.3;
const EASEL: Point = { x: 178, y: 210 };

const waiting: Scene = {
  lasts: 15,
  told: 4.4,
  best: 4.9,
  heard: [...cues(GROWS, 'creak'), ...cues(every(DRUMS, DRUMS, 15), 'fingers', { level: 0.6 }), ...cues(every(EACH, EACH, 15), 'pencil', { take: 3, level: 0.5 })],
  draw(pen, t, calm = 0) {
    // The last of these is the one he has when he finds out.
    const grown = grownAt(t);
    const seatY = mix(318, 226, grown);
    const x = 482;
    const size = mix(1.1, 0.9, grown);
    pen.view({ at: { x: 330, y: mix(222, 214, grown) }, zoom: mix(1.06, 0.94, grown) });
    pen.light({ at: { x: 240, y: 60 }, reach: 520, near: 0.6, rest: 0.32 });
    floor(pen, 'floor', FLOOR + 6, 330, 320);
    clock(pen, 'clock', { x: 330, y: 56 }, 0.8, 5 + t * 0.09);
    // She draws the ball again, a bit further on each time. What is done goes to the row at the bottom.
    // When she asks him something her hand comes to rest, and so do his fingers.
    const works = t - calm + REST * (1 - Math.exp(-calm / REST));
    const rests = ease(calm, 0.2, 1.1);
    const frame = Math.floor(works / EACH);
    const into = works / EACH - frame;
    bar(pen, 'easel.leg-a', { x: EASEL.x - 34, y: EASEL.y + 70 }, { x: EASEL.x - 58, y: FLOOR }, 4.4, ORANGE);
    bar(pen, 'easel.leg-b', { x: EASEL.x + 34, y: EASEL.y + 70 }, { x: EASEL.x + 58, y: FLOOR }, 4.4, ORANGE);
    pen.form('sheet', SHEET_OF_PAPER, { ...EASEL, size: 1.12, turn: -2 });
    pen.ribbon('easel.tray', [{ x: EASEL.x - 70, y: EASEL.y + 76 }, { x: EASEL.x + 70, y: EASEL.y + 76 }], 5, ORANGE, {}, { pieces: 4 });
    const centre: Point = { x: EASEL.x, y: EASEL.y + 36 - highOn(frame) * 72 };
    const drawn = ease(into, 0.08, 0.72);
    const lead = (share: number): Point => from(centre, share * 360 - 80, 24);
    const circle = Array.from({ length: 17 }, (_, step) => lead(step / 16));
    pen.line('drawing', circle, { ink: 'over', size: 2.6, apart: 4.2, until: drawn, shown: into < 0.94 ? 1 : 0 });
    for (let index = 0; index < 9; index += 1) {
      const isDone = index < frame;
      const place: Point = { x: 34 + index * 36, y: 388 };
      pen.form(`done-${index}`, FRAME, { ...place, size: 0.3 }, { shown: isDone ? 1 : 0 });
      pen.dot(`done-${index}.ball`, place.x, place.y + 9 - highOn(index) * 19, isDone ? 4 : 0, 'orange');
    }
    const drew = lead(drawn);
    const tip: Point = { x: drew.x - rests * (20 + sway(t, 0.21) * 3), y: drew.y - rests * (15 + sway(t, 0.17) * 3) };
    herHand(pen, 'her', { at: { x: tip.x - 66, y: tip.y - 58 }, turn: 41, size: 1.02, curl: [0.24, 0.5, 0.7, 0.78], thumb: 0.3, spread: 0.6, arm: [{ x: -80, y: -40 }] }, t);
    pencil(pen, 'pencil', tip, { x: -0.6, y: -1 }, 40);
    // The chair, from the one everybody has to the one nobody else does.
    const cloth: Cloth = grown > 0.42 ? RED : PAPER;
    const wide = mix(9, 25, grown);
    const tall = mix(98, 192, grown);
    bar(pen, 'chair.post', { x: x + 6, y: seatY + 10 }, { x: x + 6, y: 392 }, mix(4.5, 8, grown), PALE);
    pen.ribbon('chair.foot', [{ x: x - mix(34, 62, grown), y: 406 }, { x: x + 6, y: 390 }, { x: x + mix(46, 74, grown), y: 406 }], mix(4.5, 7, grown), PALE, {}, { pieces: 8 });
    pen.ribbon('chair.back', [{ x: x + mix(48, 60, grown), y: seatY - tall }, { x: x + mix(56, 72, grown), y: seatY - tall * 0.5 }, { x: x + mix(46, 54, grown), y: seatY - 6 }], (along) => wide * mix(1.12, 0.86, along), cloth, {}, { pieces: 7 });
    pen.ribbon('chair.seat', [{ x: x - mix(38, 52, grown), y: seatY }, { x: x + 48, y: seatY }], mix(9, 17, grown), cloth, {}, { pieces: 6 });
    // He looks at the clock, at her, and at the clock. His fingers do not stop.
    const drums = t % DRUMS;
    const drum = Math.max(0, Math.sin(clamp(drums / 0.42) * Math.PI * 3)) * 6 * (1 - rests);
    const jolt = GROWS.reduce((sum, at) => sum + swell(t, at, at + 0.14, at + 0.6), 0);
    const looksUp = through(t, [0, 0], [0.6, 1], [1.5, 1], [2, 0], [3.4, 0], [3.8, 1], [4.6, 1], [5, 0], [7, 0], [7.4, 1], [8.2, 1], [8.6, 0], [10.6, 0], [11, 1]) * (1 - rests);
    const hips: Point = { x: x - 2, y: seatY - 16 };
    const dangles = ease(grown, 0.1, 0.5);
    const footY = mix(FLOOR - 13, seatY + 62 * size, dangles);
    const swings = sway(t, 0.9) * mix(9, 3, rests) * dangles;
    const armRest: Point = { x: x - mix(48, 58, grown), y: seatY - mix(26, 48, grown) };
    const stance: Stance = {
      at: hips,
      size,
      turn: -0.58,
      lean: mix(13, 2, grown),
      hunch: 0.1 + breath(t) * 0.06,
      head: { turn: mix(-0.6, -0.34, looksUp), nod: mix(2, -14, looksUp) + jolt * 5, tilt: sway(t, 0.5) * 3 },
      face: { eyes: Math.min(blink(t, 4), mix(0.86, 1, looksUp)), look: { x: mix(-0.9, -0.6, looksUp), y: mix(0.1, -0.8, looksUp) }, brow: 0.6, raise: 0.4 * looksUp + 0.5 * jolt, smile: -0.4, mouth: 0.6 * Math.max(0, sway(t, 3.2)) * (1 - ease(t, 2.6, 3)) },
      near: { x: armRest.x + 6, y: armRest.y - 8 - drum, bend: { x: 1, y: 0.4 }, turn: 6 },
      far: { x: x - 34, y: seatY - 26, bend: { x: 0.4, y: 1 } },
      nearFoot: { x: x - mix(66, 48, dangles) + swings, y: footY, bend: { x: -1, y: -0.6 } },
      farFoot: { x: x - mix(44, 34, dangles) - swings, y: footY, bend: { x: -1, y: -0.6 } }
    };
    const him = body(pen, 'him', stance, HIM);
    him.farLeg();
    him.farArm();
    him.nearLeg();
    him.torso();
    him.head();
    // The arm of the chair is only there once the chair is somebody's.
    pen.ribbon('chair.arm', [{ x: armRest.x, y: armRest.y + 8 }, { x: x + 44, y: armRest.y + 8 }], mix(5, 11, grown), cloth, { shown: ease(t, 1.3, 1.9) }, { pieces: 5 });
    him.nearArm();
    pen.specks('drums', 18, (index) => {
      const life = clamp((drums - 0.06 * (index % 3)) / 0.5);
      return life <= 0 || life >= 1 ? null : { x: armRest.x - 6 - index * 2.4 * life, y: armRest.y - 6 - (index % 6) * 5 * life, size: 2.2 * (1 - life) * (1 - rests), ink: 'canary' };
    });
  }
};

export const CHAIR = { hurrying, patting, yawning, keeping, laughing, mending, insisting, rationing, waiting };
