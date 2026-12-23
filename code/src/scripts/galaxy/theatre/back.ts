// The way back: what she needs him for, what she cannot be, and what he had forgotten. The light comes from him, and at the
// end from outside.

import type { Point } from '../shapes';
import { blink, body, CANARY, DARK, HIM, ORANGE, PALE, PAPER, RED, SKIN, type Look } from './cast';
import { chair, DESK_Y, floor, FLOOR, office, seatedAt, sitting } from './desk';
import { standing } from './gait';
import type { Scene } from './pen';
import { bar, between, from, GOURD, hand, herHand, sideLaptop, steam } from './props';
import { glint, ring } from './things';
import { clamp, ease, hashed, mix, settle, sway, swell, through } from './time';

// ---------- What she needs him for: all of it is there but one ----------

const RING_AT: Point = { x: 432, y: 172 };
const AROUND = 10;
/** Lines from one to another across it. */
const ACROSS = [[0, 3], [0, 7], [2, 6], [4, 8], [5, 9]] as const;
/** How many steps away from the empty place, counted around. */
const stepsTo = (index: number): number => Math.min(index % AROUND, (AROUND - index) % AROUND);

const fitting: Scene = {
  lasts: 4.8,
  told: 2.4,
  best: 1.9,
  draw(pen, t) {
    const lifts = settle(t, 0.1, 0.84, 0.5);
    const snaps = ease(t, 0.86, 0.98);
    const lit = ease(t, 0.98, 1.8);
    const turns = ease(t, 1.3, 5.6) * 22;
    const node = (index: number): Point => from(RING_AT, ((index % AROUND) / AROUND) * 360 + 184 + turns, 126 * (index % AROUND === 0 ? 1 : 0.8 + 0.34 * hashed(index + 0.4)));
    const lightOf = (steps: number): number => ease(t, 0.98 + steps * 0.1, 1.2 + steps * 0.1);
    pen.light({ at: between(node(0), RING_AT, lit), reach: mix(130, 380, lit), near: 0.55, rest: mix(0.24, 0.34, lit), ink: 'canary' });
    floor(pen, 'floor', FLOOR + 5, 300, 260);
    for (let index = 0; index < AROUND; index += 1) {
      const isOpen = index === 0 || index === AROUND - 1;
      const on = lightOf(Math.min(stepsTo(index), stepsTo(index + 1)));
      const [a, b] = index === 0 ? [node(1), node(0)] : [node(index), node(index + 1)];
      // The two that end in the empty place reach for it.
      const until = isOpen ? mix(0.52 + 0.1 * sway(t, 1.4), 1, snaps) : 1;
      pen.line(`edge-${index}`, [a, b], { ink: on > 0.4 ? 'canary' : 'pale', size: mix(1.7, 3, on) + 1.6 * swell(t, 1 + stepsTo(index) * 0.1, 1.16 + stepsTo(index) * 0.1, 1.6 + stepsTo(index) * 0.1), apart: 7, until });
    }
    ACROSS.forEach(([a, b], index) => {
      const on = lightOf(Math.min(stepsTo(a), stepsTo(b)) + 1);
      pen.line(`across-${index}`, [node(a), node(b)], { ink: on > 0.4 ? 'orange' : 'pale', size: mix(1.1, 1.9, on), apart: 8, until: a === 0 ? mix(0.86, 1, snaps) : 1, from: a === 0 ? mix(0.3, 0, snaps) : 0 });
    });
    const size = 1.22;
    const tiptoe = swell(t, 0.45, 0.9, 1.6);
    const lets = ease(t, 1.45, 2.15);
    const legs = standing(206, FLOOR, size, 17);
    const hips: Point = { x: legs.at.x + tiptoe * 14 - lets * 4, y: legs.at.y - tiptoe * 13 };
    const gap = node(0);
    const star = between(between({ x: hips.x + 62, y: hips.y - 56 }, { x: gap.x - 7, y: gap.y + 16 }, lifts), gap, snaps);
    const him = body(
      pen,
      'him',
      {
        at: hips,
        size,
        turn: 0.5,
        lean: mix(4, 10, tiptoe) - lets * 9,
        head: { turn: 0.55, nod: through(t, [0, 12], [0.7, -10], [1.6, -15], [4, -12]), tilt: -3 * lets },
        face: { eyes: blink(t, 2), look: { x: 0.6, y: mix(0.4, -0.8, ease(t, 0.1, 0.5)) }, raise: 0.2 + 0.7 * lit, brow: -0.5 * (1 - lit), smile: mix(-0.1, 0.85, lit), mouth: 0.3 * swell(t, 0.98, 1.2, 1.8) },
        near: { x: mix(star.x - 15, hips.x - 34, lets), y: mix(star.y + 20, hips.y - 2, lets), bend: { x: mix(0.1, -1, lets), y: 1 } },
        far: { x: mix(star.x + 5, hips.x + 62, lets), y: mix(star.y + 22, hips.y - 52, lets), bend: { x: 0.3, y: 1 } },
        nearFoot: { ...legs.nearFoot, turn: tiptoe * 26 },
        farFoot: { ...legs.farFoot, turn: tiptoe * 26 }
      },
      HIM
    );
    him.farArm();
    him.legs();
    him.torso();
    him.head();
    for (let index = 1; index < AROUND; index += 1) {
      const on = lightOf(stepsTo(index));
      glint(pen, `node-${index}`, node(index), mix(0.62, 1.05, on) * (1 + 0.14 * sway(t, 0.7, hashed(index))) + 0.5 * swell(t, 1 + stepsTo(index) * 0.1, 1.16 + stepsTo(index) * 0.1, 1.7 + stepsTo(index) * 0.1), on > 0.5 ? 'canary' : 'paper', hashed(index + 0.2) * 90);
    }
    glint(pen, 'star', star, mix(1.5, 1.35, snaps) + 1.1 * swell(t, 0.94, 1.04, 1.6), 'canary', t * 20);
    pen.dot('star.core', star.x, star.y, 6.4, 'paper');
    him.nearArm();
    // The empty place calls until it is taken.
    pen.specks('gap', 26, (index) => {
      const life = (t * 1.1) % 1;
      return { ...from(gap, (index / 26) * 360, mix(30, 13, life)), size: 2.1 * Math.sin(life * Math.PI) * (1 - snaps), ink: 'canary' };
    });
    ring(pen, 'click', gap, clamp((t - 0.98) / 0.9), 170, 'canary', 56);
  }
};

// ---------- He used to ask somebody else ----------

const COWORKER: Look = { hair: 'short', hairCloth: ORANGE, shirt: RED, legs: DARK, shoes: PAPER, sleeve: 0.5 };

const turning: Scene = {
  lasts: 5.6,
  told: 3.3,
  best: 1.1,
  draw(pen, t) {
    // Two people at the same screen, laughing at something. Then one, and a chair.
    const [seat, beside] = [396, 552];
    const laughs = swell(t, 0.5, 0.8, 1.7);
    const laugh = (phase: number): number => Math.max(0, sway(t, 2.5, phase)) * laughs;
    const goes = clamp((t - 1.5) / 1.25);
    const alone = ease(t, 1.6, 2.5);
    const turnsBack = ease(t, 2.75, 3.4);
    const hinge: Point = { x: 236, y: DESK_Y - 10 };
    pen.light({ at: { x: mix(380, 262, alone), y: mix(-40, 220, alone) }, reach: mix(540, 250, alone), near: 0.5, rest: mix(0.32, 0.19, alone), dim: 'pale' });
    floor(pen, 'floor', FLOOR + 6, 380, 300);
    chair(pen, 'other', beside + ease(t, 1.9, 3.4) * 22, mix(1, 0.42, ease(t, 2, 3.8)));
    const pats = ease(t, 0.28, 0.6);
    const friend = body(
      pen,
      'friend',
      sitting(beside, t, {
        turn: -0.5,
        lean: mix(-4, -15, pats) + laugh(0.1) * 5,
        head: { turn: -0.52, nod: mix(2, -7, laughs) - laugh(0.1) * 7, tilt: -5 * laughs },
        face: { eyes: mix(blink(t, 4), 0.05, ease(laughs, 0.4, 0.9)), look: { x: -0.7, y: 0.2 }, raise: 0.5, smile: 0.95, mouth: 0.75 * laughs },
        near: { x: beside - 30, y: 306, turn: -20 },
        far: { x: mix(beside - 50, seat + 56, pats), y: mix(300, 214, pats) + laugh(0.1) * 5, bend: { x: 0.2, y: 1 }, turn: -20 }
      }),
      COWORKER,
      { blown: goes, wind: { x: 150, y: -190 }, loose: 0.6 * goes }
    );
    friend.farLeg();
    friend.nearLeg();
    friend.torso();
    friend.head();
    friend.nearArm();
    office(pen, seat);
    const him = body(
      pen,
      'him',
      sitting(seat, t, {
        turn: through(t, [0, -0.6], [0.4, -0.34], [2.75, -0.34], [3.4, -0.6]),
        lean: mix(4, 9, turnsBack) + laugh(0) * 5 - 3 * laughs,
        hunch: mix(0.12, 0.5, turnsBack),
        head: {
          turn: through(t, [0, -0.5], [0.42, 0.36], [2.75, 0.4], [3.35, -0.6]),
          nod: through(t, [0, 4], [0.5, 0], [0.9, -8], [1.7, -2], [2.4, 7], [2.8, 10], [3.6, 5]) - laugh(0) * 7,
          tilt: 5 * laughs
        },
        face: {
          eyes: Math.min(blink(t, 5), mix(1, 0.05, ease(laughs, 0.5, 0.95)), mix(1, 0.74, turnsBack)),
          look: { x: through(t, [0, -0.5], [0.4, 0.8], [2.75, 0.8], [3.3, -0.6]), y: through(t, [0, 0.1], [2, 0], [2.7, 0.5], [3.4, 0.2]) },
          brow: -0.9 * alone,
          raise: 0.4 * laughs,
          smile: through(t, [0, 0.3], [0.8, 0.95], [1.7, 0.7], [2.5, -0.35], [3.6, -0.5]),
          mouth: 0.6 * laughs
        },
        near: { x: seat - 46, y: 305, turn: -24 },
        far: { x: mix(seat - 62, 322, turnsBack), y: mix(302, DESK_Y - 16, turnsBack), turn: mix(-24, 10, turnsBack) }
      }),
      HIM
    );
    seatedAt(him, () => sideLaptop(pen, 'laptop', hinge, 1, 1.12));
    // A hand on the shoulder. No screen has one.
    friend.farArm();
  }
};

// ---------- He offers her some ----------

const offering: Scene = {
  lasts: 4.6,
  told: 2.6,
  best: 1.35,
  draw(pen, t) {
    const comes = settle(t, 0, 0.5, 0.7);
    const nudge = swell(t, 1.5, 1.85, 2.5);
    const cup: Point = { x: mix(600, 364, comes) - nudge * 14, y: mix(450, 252, comes) + sway(t, 0.27) * 2.4 };
    const size = 2.2;
    pen.view({ zoom: mix(1, 1.07, ease(t, 0, 4)) });
    pen.light({ at: { x: cup.x - 40, y: cup.y - 90 }, reach: 330, near: 0.6, rest: 0.34 });
    const wrist: Point = { x: cup.x + 116, y: cup.y + 34 };
    hand(
      pen,
      'his',
      {
        at: wrist,
        turn: 190,
        size: 2.05,
        curl: [0.36, 0.4, 0.46, 0.54],
        thumb: 0.72,
        flip: true,
        spread: 0.7,
        arm: [{ x: wrist.x + 210, y: wrist.y + 190 }, { x: wrist.x + 92, y: wrist.y + 72 }],
        holds: () => {
          pen.form('gourd', GOURD, { ...cup, size, turn: -4 - nudge * 7 });
          pen.ribbon('leaves', [{ x: cup.x - 27, y: cup.y - 64 }, { x: cup.x + 20, y: cup.y - 66 }], 5, CANARY, {}, { pieces: 4 });
          bar(pen, 'straw', { x: cup.x + 7, y: cup.y - 62 }, { x: cup.x + 41, y: cup.y - 134 }, 4.2, PALE);
        }
      },
      SKIN,
      {},
      // It is lost in the dark before it gets to him, who is right there with the same one in his hand.
      (along) => ({ ...PALE, there: clamp(along * 2.2) })
    );
    steam(pen, 'steam', { x: cup.x - 16, y: cup.y - 74 }, t + 0.8, 1.9, ease(t, 0.35, 0.7));
    // She has read about this a million times. She gets as near as one can get.
    const nears = settle(t, 0.42, 1.12, 0.3) - 0.2 * swell(t, 1.2, 1.5, 1.95) + 0.03 * sway(t, 1.1);
    const tip: Point = { x: mix(60, cup.x - 74, nears), y: mix(30, cup.y - 24, nears) };
    const goes = mix(52, 33, clamp(nears));
    const away = 86 * 1.75;
    herHand(
      pen,
      'her',
      {
        at: from(tip, goes + 180, away),
        turn: goes,
        size: 1.75,
        curl: [0.04, 0.16 + 0.05 * sway(t, 0.8), 0.26 + 0.05 * sway(t, 0.7, 0.2), 0.36],
        thumb: 0.8,
        flip: false,
        spread: 1,
        arm: [from(tip, goes + 180 + 6, away + 230)]
      },
      t
    );
    glint(pen, 'almost', { x: tip.x + 16, y: tip.y + 6 }, 0.95 * ease(t, 1.05, 1.3) * (0.7 + 0.3 * sway(t, 1.3)), 'canary', 45 + t * 30);
  }
};

export const BACK = { fitting, turning, offering };
