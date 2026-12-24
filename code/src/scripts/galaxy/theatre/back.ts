// The way back: what she needs him for, what she cannot be, and what he had forgotten. The light comes from him, and at the
// end from outside.

import type { Ink } from '../print';
import type { Point } from '../shapes';
import { blink, body, breath, CANARY, DARK, HIM, ORANGE, PALE, PAPER, RED, SKIN, STANDING, type Look } from './cast';
import { chair, DESK_Y, floor, FLOOR, office, seatedAt, sitting } from './desk';
import { standing } from './gait';
import { brace, BRACE } from './home';
import type { Cloth, Pattern, Scene } from './pen';
import { bar, between, from, GOURD, hand, herHand, sideLaptop, steam } from './props';
import { burst, glint, ring } from './things';
import { clamp, ease, fall, hashed, mix, settle, sway, swell, through, thrown } from './time';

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

// ---------- The same braces as at the start. This time he gets out ----------

/** The same shape, once it has fallen this many degrees around its foot. */
const fallen = (points: readonly Point[], foot: Point, degrees: number): readonly Point[] => {
  const angle = (degrees * Math.PI) / 180;
  return points.map(({ x, y }) => ({ x: foot.x + (x - foot.x) * Math.cos(angle) - (y - foot.y) * Math.sin(angle), y: foot.y + (x - foot.x) * Math.sin(angle) + (y - foot.y) * Math.cos(angle) }));
};

const unbraced: Scene = {
  lasts: 5,
  told: 3.3,
  best: 2.5,
  draw(pen, t) {
    // He pushes and they close again. The second time he means it.
    const first = swell(t, 0.12, 0.42, 0.66);
    const push = ease(t, 0.72, 1.24);
    const drops = fall(t, 1.2, 1.66);
    const bounce = Math.abs(Math.sin(clamp((t - 1.66) / 0.62) * Math.PI * 2)) * (1 - clamp((t - 1.66) / 0.62)) * 9;
    const strains = Math.max(first, push * (1 - ease(t, 1.24, 1.5)));
    const free = ease(t, 1.3, 1.75);
    const stretch = settle(t, 2.02, 2.7, 0.8) * (1 - ease(t, 3.3, 3.95));
    const out = first * 13 + push * 44;
    const shivers = sway(t, 8) * 1.1 * strains;
    const tilt = push * 5 + drops * 81 - bounce;
    const [left, right] = [206 - out + shivers, 454 + out + shivers];
    pen.light({ at: { x: mix(-0.5, -0.3, free), y: mix(-0.7, -0.9, free) }, near: 0.78, rest: mix(0.24, 0.42, free) });
    // Once down there is nothing to them: they were stars, and they go.
    const undone = ease(t, 1.7, 2.75);
    pen.ribbon('brace.left', fallen(brace(left, 1), { x: left + 4, y: 424 }, -tilt), 13.5, BRACE, { blown: undone, wind: { x: -90, y: -170 } }, { pieces: 34 });
    pen.ribbon('brace.right', fallen(brace(right, -1), { x: right - 4, y: 424 }, tilt), 13.5, BRACE, { blown: undone, wind: { x: 90, y: -170 } }, { pieces: 34 });
    floor(pen, 'floor', FLOOR + 6, 330, mix(140, 330, free));
    const size = 1.32;
    const hips: Point = { x: 330, y: FLOOR - STANDING * size + strains * 13 - stretch * 5 };
    const spread = swell(t, 1.2, 1.6, 2.1);
    const reach = { near: { x: left + 27, y: hips.y - 64 }, far: { x: right - 27, y: hips.y - 64 } };
    const wide = { near: { x: hips.x - 128, y: hips.y - 78 }, far: { x: hips.x + 128, y: hips.y - 78 } };
    const high = { near: { x: hips.x - 92, y: hips.y - 176 }, far: { x: hips.x + 92, y: hips.y - 176 } };
    const calm = { near: { x: hips.x - 46, y: hips.y + 2 }, far: { x: hips.x + 46, y: hips.y + 2 } };
    const armOf = (which: 'near' | 'far'): Point => {
      const pushed = between(reach[which], wide[which], ease(t, 1.16, 1.4));
      const rested = between(pushed, calm[which], ease(t, 2.8, 3.2));
      return between(rested, high[which], stretch);
    };
    const chest = breath(t, 0.26);
    const him = body(
      pen,
      'him',
      {
        at: hips,
        size,
        turn: 0.1,
        lean: -3 * stretch,
        hunch: mix(0.5, 0, free) + strains * 0.22 - stretch * 0.1,
        head: { turn: through(t, [0, 0.1], [1.3, 0.1], [1.62, -0.5], [1.95, 0.5], [2.25, 0.05], [5, 0.1]), nod: mix(8, 0, free) + strains * 9 - stretch * 13 - chest * 2 * free, tilt: shivers * 1.4 + 4 * stretch },
        face: {
          eyes: t < 1.3 ? mix(blink(t, 2), 0.05, ease(strains, 0.3, 0.8)) : Math.min(blink(t, 7), 1 - ease(stretch, 0.3, 0.7)),
          look: { x: through(t, [1.3, 0], [1.62, -0.8], [1.95, 0.8], [2.25, 0]), y: 0 },
          brow: mix(mix(-0.4, 0.9, strains), 0, free),
          raise: through(t, [0, 0], [1.25, 0], [1.55, 1], [2.3, 0.5], [5, 0.3]),
          smile: through(t, [0, -0.4], [1.2, -0.5], [1.7, 0.2], [2.4, 0.8], [5, 0.9]),
          mouth: 0.5 * spread + 0.95 * ease(stretch, 0.35, 0.8) * (1 - ease(t, 3.05, 3.4))
        },
        near: { ...armOf('near'), bend: { x: -0.4, y: 1 }, turn: strains * 60 },
        far: { ...armOf('far'), bend: { x: 0.4, y: 1 }, turn: -strains * 60 },
        nearFoot: { x: 304, y: FLOOR - 13 },
        farFoot: { x: 356, y: FLOOR - 13 }
      },
      HIM
    );
    him.all();
    // They hit the ground on both sides.
    pen.specks('dust', 70, (index) => {
      const life = clamp((t - 1.63 - (index % 5) * 0.02) / 1);
      if (life <= 0 || life >= 1) return null;
      const side = index % 2 === 0 ? -1 : 1;
      const along = 180 + hashed(index) * 170;
      return { x: 330 + side * (along + thrown(life, 0, 1) * 22), y: FLOOR - thrown(life, 0, 1) * (8 + hashed(index + 0.5) * 54), size: 3.2 * (1 - life), ink: index % 3 === 0 ? 'canary' : 'paper' };
    });
    burst(pen, 'free', { x: 330, y: hips.y - 90 }, clamp((t - 1.22) / 0.9), 230, ['paper', 'canary'], 34);
  }
};

// ---------- Awake ----------

const PANE = { left: 158, right: 502, middle: 146, half: 124 } as const;
const glow = (ink: Ink): Cloth => ({ lit: ink, base: ink, shade: ink, flat: 1 });
/** What the sky is made of, from the sun out. */
const DAWN = [
  { until: 74, cloth: glow('paper') },
  { until: 158, cloth: glow('canary') },
  { until: 262, cloth: glow('orange') },
  { until: Infinity, cloth: glow('red') }
] as const;
const SHADED: Cloth = { lit: 'paper', base: 'pale', shade: 'pale', gain: 0.7, least: 0.16 };

const awake: Scene = {
  lasts: 6,
  told: 3.8,
  best: 2.9,
  draw(pen, t) {
    // The room of the first question, from the other side. He opens it himself.
    const pulls = settle(t, 0.2, 0.86, 0.6);
    const rises = ease(t, 0.4, 3.4);
    const day = ease(t, 0.4, 1.7);
    const breathes = ease(t, 1.15, 1.8) * (1 - ease(t, 2.5, 3.1));
    const looks = ease(t, 2.05, 2.75);
    const sun: Point = { x: 446, y: mix(246, 112, rises) };
    const GROUND = 386;
    const size = 0.96;
    pen.view({ at: { x: mix(330, 340, looks), y: mix(220, 178, looks) }, zoom: mix(1, 1.2, looks) });
    pen.light({ at: sun, reach: mix(70, 620, day), rest: mix(0.15, 0.36, day), dim: 'pale' });
    const sky: Pattern = (along, across) => {
      const [x, y] = [mix(PANE.left, PANE.right, along), PANE.middle - across * PANE.half];
      const far = Math.hypot(x - sun.x, y - sun.y) * mix(1.7, 1, rises) + (hashed(along * 991 + across * 337) - 0.5) * 66;
      return DAWN.find(({ until }) => far < until)?.cloth ?? DAWN[3].cloth;
    };
    pen.ribbon('out', [{ x: PANE.left, y: PANE.middle }, { x: PANE.right, y: PANE.middle }], PANE.half, sky, {}, { cut: true, pieces: 3, fine: 0.34 });
    pen.ribbon('sun', [sun, { x: sun.x, y: sun.y - 0.01 }], mix(22, 31, rises), glow('paper'), {}, { pieces: 3, fine: 1.2 });
    pen.ribbon('hills', [{ x: 160, y: 266 }, { x: 236, y: 246 }, { x: 330, y: 266 }, { x: 420, y: 251 }, { x: 502, y: 262 }], 22, DARK, {}, { pieces: 14, cut: true, fine: 0.5 });
    // On everything in here it comes from behind: an edge of light until he turns his face to it.
    pen.light({ at: sun, reach: mix(70, 620, day), near: mix(-0.34, 0.42, looks), rest: mix(0.15, 0.36, day), ink: 'canary', dim: 'pale' });
    [0, 1, 2].forEach((index) => {
      const x = 150 + ease(t, 1, 5.4) * 330 + index * 30;
      const y = 84 - ease(t, 1, 5.4) * 40 + (index % 2) * 13;
      const flap = 5 + 5 * sway(t, 2.3, index * 0.3);
      const inside = x > 166 && x < 494 && t > 1;
      pen.line(`bird-${index}`, [{ x: x - 10, y: y - flap }, { x, y }, { x: x + 10, y: y - flap }], { ink: 'over', size: inside ? 2.6 : 0, apart: 3.2, clears: inside });
    });
    bar(pen, 'frame.left', { x: 154, y: 16 }, { x: 154, y: 274 }, 6, PAPER);
    bar(pen, 'frame.right', { x: 506, y: 16 }, { x: 506, y: 274 }, 6, PAPER);
    pen.ribbon('frame.sill', [{ x: 138, y: 278 }, { x: 522, y: 278 }], 7, PAPER, {}, { pieces: 6 });
    // The curtains go after his hands, and the cloth comes late.
    const edge = (y: number, late: number): number => {
      const at = t - late - Math.abs(y - 170) * 0.0011;
      return mix(5, 176, settle(at, 0.2, 0.92, 0.7)) + 5 * sway(at, 1.2) * swell(at, 0.7, 1, 2.6);
    };
    const folds: Pattern = (_, across) => (Math.sin(across * 13) > 0 ? PALE : SHADED);
    const curtain = (id: string, side: 1 | -1): void => {
      const heights = [22, 90, 160, 230, 292];
      const inner = heights.map((y) => 330 + side * edge(y, 0));
      const outer = 330 + side * 212;
      pen.ribbon(
        id,
        heights.map((y, index) => ({ x: ((inner[index] ?? 330) + outer) / 2, y })),
        (along) => {
          const step = clamp(along) * 4;
          const low = Math.min(3, Math.floor(step));
          return Math.abs(outer - mix(inner[low] ?? 330, inner[low + 1] ?? 330, step - low)) / 2;
        },
        folds,
        {},
        { pieces: 12, cut: true, fine: 0.2 }
      );
    };
    curtain('curtain.left', -1);
    curtain('curtain.right', 1);
    pen.ribbon('rod', [{ x: 108, y: 14 }, { x: 552, y: 14 }], 4.4, ORANGE, {}, { pieces: 6 });
    // The day comes in and lies down on the floor.
    pen.specks('pool', 250, (index) => {
      const row = Math.floor(index / 36);
      const along = ((index % 36) + (row % 2) * 0.5) / 36;
      const deep = row / 6;
      const x = mix(mix(168, 96, deep), mix(492, 536, deep), along);
      const shadow = Math.abs(x - mix(322, 292, deep)) < mix(34, 46, deep);
      return { x, y: mix(GROUND + 4, 440, deep), size: shadow ? 0 : mix(3, 2.1, deep) * day * (1 - 0.7 * Math.abs(along - 0.5) ** 2), ink: 'canary' };
    });
    // And it fills the room.
    pen.specks('beams', 324, (index) => {
      const beam = index % 18;
      const along = (Math.floor(index / 18) / 18 + t * 0.045 + hashed(beam) * 0.05) % 1;
      const place = from(sun, (beam / 18) * 360 + 7 + 3 * sway(t, 0.05, hashed(beam + 0.5)), 130 + along * 380);
      const inside = place.x > 112 && place.x < 548 && place.y < 290;
      const comes = ease(day * 1.6 - along * 0.6, 0, 1);
      return { ...place, size: inside ? 0 : (beam % 2 === 0 ? 3.3 : 2.1) * Math.sin(Math.PI * clamp(along * 0.86 + 0.14)) ** 0.7 * comes, ink: beam % 2 === 0 ? 'canary' : 'orange' };
    });
    // The bed he could not sleep in.
    pen.ribbon('bed', [{ x: -30, y: 408 }, { x: 116, y: 408 }], 24, { lit: 'paper', base: 'pale', shade: 'pale', least: 0.22 }, {}, { pieces: 5, fine: 0.5 });
    pen.ribbon('bed.blanket', [{ x: -20, y: 378 }, { x: 44, y: 370 }, { x: 96, y: 388 }, { x: 128, y: 426 }], (along) => through(along, [0, 20], [0.4, 25], [0.75, 18], [1, 11]), { lit: 'canary', base: 'orange', shade: 'orange', least: 0.26 }, {}, { pieces: 12, fine: 0.55 });
    const legs = standing(322, GROUND, size, 17);
    const chest = breathes * 6 + breath(t, 0.24) * 1.4;
    const grip = (side: 1 | -1): Point => ({ x: 330 + side * mix(12, 112, pulls), y: mix(206, 176, pulls) });
    const lets = ease(t, 1, 1.35);
    const wide = (side: 1 | -1): Point => ({ x: 326 + side * (96 - 6 * sway(t, 0.3)), y: legs.at.y - 108 - breathes * 18 });
    const down = ease(t, 2.6, 3.3);
    const armOf = (side: 1 | -1): Point => between(between(grip(side), wide(side), lets), { x: 324 + side * 38, y: legs.at.y + 4 }, down);
    const him = body(
      pen,
      'him',
      {
        ...legs,
        at: { x: legs.at.x, y: legs.at.y - chest * 0.5 },
        size,
        turn: mix(0.08, 0.42, looks),
        lean: -4 * breathes,
        hunch: mix(0.32, 0, ease(t, 0.3, 1)) - 0.12 * breathes,
        head: { turn: through(t, [0, 2], [2.05, 2], [2.85, 0.5], [6, 0.5]), nod: through(t, [0, 9], [0.7, 0], [1.7, -13], [2.8, -4], [6, -6]), tilt: 3 * looks },
        face: { eyes: Math.min(blink(t, 3), 0.94), look: { x: 0.3, y: -0.1 }, raise: 0.7, smile: 1 },
        near: { ...armOf(-1), bend: { x: -0.4, y: 1 }, turn: 0 },
        far: { ...armOf(1), bend: { x: 0.4, y: 1 }, turn: 0 }
      },
      HIM
    );
    him.all();
  }
};

export const BACK = { fitting, turning, offering, unbraced, awake };
