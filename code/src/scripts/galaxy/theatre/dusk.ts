// What it costs, and who pays for it. The sun is going down: the light in these goes out, or comes from something small.

import type { Point } from '../shapes';
import { blink, body, BOY, breath, CANARY, DARK, HIM, MASTER, ORANGE, PALE, PAPER, RED, type Look } from './cast';
import { floor, FLOOR } from './desk';
import { planted, running as runningLegs, standing, walking } from './gait';
import type { Cloth, Form, Pattern, Pen, Scene } from './pen';
import { bar, between, box, disc, from } from './props';
import { ring, word } from './things';
import { clamp, ease, hashed, mix, settle, sway, swell, through, thrown } from './time';

const flat = (ink: 'paper' | 'over' | 'orange' | 'canary' | 'pale' | 'red', much = 0.8): Cloth => ({ lit: ink, base: ink, shade: ink, flat: much });

/** Whoever used to do voices, and whoever used to animate. */
const VOICE: Look = { hair: 'short', hairCloth: PALE, shirt: RED, legs: DARK, shoes: PAPER, sleeve: 0.5 };
const ANIMATOR: Look = { hair: 'bun', hairCloth: ORANGE, shirt: CANARY, legs: DARK, shoes: PAPER, sleeve: 0.5 };

// ---------- The one who used to do voices ----------

/** A band and its two cups, open downwards. Whoever wears them has one of the cups on the side that does not show. */
function phones(pen: Pen, middle: Point, r: number, { turn, wide }: { readonly turn: number; readonly wide: number }): { readonly behind: () => void; readonly front: () => void } {
  const angle = (turn * Math.PI) / 180;
  const at = (degrees: number, out = r): Point => {
    const flat0 = from({ x: 0, y: 0 }, degrees - 90, out);
    const x = flat0.x * wide;
    return { x: middle.x + x * Math.cos(angle) - flat0.y * Math.sin(angle), y: middle.y + x * Math.sin(angle) + flat0.y * Math.cos(angle) };
  };
  const cup = (name: string, side: 1 | -1): void => pen.ribbon(`phones.${name}`, [at(side * 90, r * 0.98), at(side * 114, r * 0.98)], r * 0.18, CANARY, {}, { pieces: 4, fine: 1.2 });
  const band = (name: string, side: 1 | -1): void => pen.ribbon(`phones.band-${name}`, [-6, 20, 45, 70, 92].map((degrees) => at(side * degrees)), r * 0.08, DARK, {}, { pieces: 9, close: true });
  return {
    behind: () => {
      band('far', 1);
      cup('far', 1);
    },
    front: () => {
      band('near', -1);
      cup('near', -1);
    }
  };
}

const studio: Scene = {
  lasts: 4.6,
  told: 3.2,
  best: 0.8,
  draw(pen, t) {
    const size = 1.24;
    const off = 1.24;
    const isOn = t < off || (t > off + 0.09 && t < off + 0.16);
    // He gives it everything until the light goes out. Then there is only what he does with his hands.
    const gives = 1 - ease(t, off, off + 0.3);
    const lifts = ease(t, 1.95, 2.3);
    const hangs = ease(t, 2.4, 3.05);
    const lets = ease(t, 3.05, 3.5);
    pen.light(isOn ? { at: { x: 300, y: 10 }, reach: 430, near: 0.6, rest: 0.3 } : { at: { x: -0.2, y: -1 }, near: 0.34, rest: 0.17, dim: 'pale' });
    floor(pen, 'floor', FLOOR + 5, 300, 240);
    pen.ribbon('sign', [{ x: 78, y: 62 }, { x: 152, y: 62 }], 19, isOn ? { lit: 'canary', base: 'orange', shade: 'red', flat: 0.9 } : { ...flat('pale', 0.1), least: 0.2 }, {}, { cut: true, pieces: 3 });
    pen.specks('sign.light', 40, (index) => ({ ...from({ x: 115, y: 62 }, index * 9, 46 + hashed(index) * 26), size: isOn ? 2 : 0, ink: 'orange' }));
    const hook: Point = { x: 452, y: 206 };
    bar(pen, 'stand', { x: 452, y: 214 }, { x: 452, y: 404 }, 4.4, PALE);
    pen.ribbon('stand.foot', [{ x: 416, y: 407 }, { x: 488, y: 407 }], 6, PALE, {}, { pieces: 3 });
    pen.ribbon('mic', [{ x: 452, y: 206 }, { x: 446, y: 152 }], (along) => mix(12, 20, along), (along) => (along < 0.36 ? PALE : Math.floor(along * 15) % 2 === 0 ? PAPER : PALE), {}, { pieces: 6, fine: 1.2 });
    const legs = standing(268, FLOOR, size, 18);
    const says = gives * Math.max(0, 0.55 + 0.45 * Math.sin(t * 13) + 0.3 * Math.sin(t * 7.3));
    const arm = gives * (0.5 + 0.5 * sway(t, 0.8));
    const headGoes = through(t, [0, -6], [0.5, 6], [0.9, -8], [1.3, 2], [2, 6], [3, 16], [3.8, 20]);
    const actor = body(
      pen,
      'him',
      {
        ...legs,
        at: { x: legs.at.x + gives * 7, y: legs.at.y },
        size,
        turn: 0.46,
        lean: mix(1, 9 + sway(t, 0.8) * 3, gives),
        hunch: mix(0.42, 0.05, gives),
        head: { turn: 0.52, nod: headGoes, tilt: gives * sway(t, 0.8, 0.2) * 5 },
        face: { eyes: mix(Math.min(blink(t, 2), 0.72), through(t, [0, 0.9], [0.5, 0.1], [0.8, 1], [1.2, 1]), gives), look: { x: 0.7, y: mix(0.7, 0, gives) }, brow: mix(-0.9, 0.4 * sway(t, 1.1), gives), raise: gives * 0.7, smile: mix(-0.55, 0.4, gives), mouth: says },
        near: {
          x: mix(mix(legs.at.x - 40, 196, lifts), mix(hook.x - 40, legs.at.x - 36, lets), hangs),
          y: mix(mix(legs.at.y - 10, 132, lifts), mix(hook.y + 12, legs.at.y + 8, lets), hangs),
          bend: { x: mix(-1, 0, hangs), y: 1 }
        },
        far: { x: mix(legs.at.x + 40, 366, arm), y: mix(legs.at.y + 6, 126 + sway(t, 1.6) * 10, arm), bend: { x: 0.6, y: 1 }, turn: -20 * arm }
      },
      VOICE
    );
    const r = actor.headR * 1.1;
    const over: Point = { x: actor.headAt.x - 8 + 10 * lifts, y: actor.headAt.y - 24 * lifts };
    const place = between(over, { x: hook.x - 6, y: hook.y + 46 }, hangs);
    const headphones = phones(pen, { x: place.x, y: place.y - Math.sin(hangs * Math.PI) * 34 }, mix(r, r * 0.72, hangs), {
      turn: mix(headGoes * 0.3 - 10 * lifts, 0, hangs) + hangs * sway(t, 0.7) * 5,
      wide: mix(0.74, 1, hangs)
    });
    actor.legs();
    actor.farArm();
    headphones.behind();
    actor.torso();
    actor.head();
    headphones.front();
    actor.nearArm();
    // His voice, on its way to the microphone.
    pen.specks('voice', 60, (index) => {
      const wave = Math.floor(index / 12);
      const life = (t * 1.5 + wave / 5) % 1;
      const angle = ((index % 12) / 11 - 0.5) * 74;
      const place0 = from({ x: actor.headAt.x + 34, y: actor.headAt.y + 34 }, angle - 6, 18 + life * 92);
      return { ...place0, size: gives * 2.8 * Math.sin(life * Math.PI), ink: 'canary' };
    });
  }
};

// ---------- It happened once: he had to get going by himself ----------

const WHEEL = 50;
const wobbling: Scene = {
  lasts: 5,
  told: 2.8,
  best: 2.7,
  draw(pen, t) {
    // Two false starts, a foot on the ground each time, and the third one goes.
    const x = through(t, [0, 128], [0.42, 176], [0.7, 184], [0.95, 184], [1.38, 244], [1.7, 256], [1.92, 256], [2.7, 332], [5, 560]);
    const rides = ease(t, 1.95, 2.35);
    const stops = Math.max(swell(t, 0.38, 0.62, 0.98), swell(t, 1.34, 1.62, 1.96));
    const shaky = mix(1, 0.24, ease(t, 2.2, 3.8));
    const lean = -stops * 9 + sway(t, 1.05) * 7 * rides * shaky + swell(t, 0.05, 0.25, 0.5) * 4;
    const away = sway(t, 0.52) * 7 * rides * shaky;
    const ground = FLOOR + away;
    const angle = (lean * Math.PI) / 180;
    const on = (across: number, high: number): Point => ({ x: x + across * Math.cos(angle) + high * Math.sin(angle), y: ground + across * Math.sin(angle) - high * Math.cos(angle) });
    const spin = x / WHEEL;
    pen.light({ at: { x: 0.5, y: -0.75 }, near: 0.6, rest: 0.32 });
    floor(pen, 'floor', FLOOR + 8, 330, 330);
    // The way he has come: it was not a straight line.
    pen.specks('track', 90, (index) => {
      const back = 128 - 68 + index * 6;
      if (back > x - 60) return null;
      return { x: back, y: FLOOR + 9 + Math.sin(index * 0.42) * 6 * mix(1, 0.3, clamp(index / 70)), size: 1.7, ink: 'canary' };
    });
    const frame = (id: string, a: Point, b: Point, half = 4.2): void => bar(pen, `bike.${id}`, a, b, half, ORANGE, {}, { cut: false, pieces: 3, fine: 1.2 });
    const [rear, front, pedals, seat, neck, bars] = [on(-70, WHEEL), on(72, WHEEL), on(-6, 54), on(-34, 122), on(50, 118), on(48, 148)];
    const size = 1;
    const turning = rides > 0 ? (x - 256) * 0.055 : t * 0;
    const crank = (late: number): Point => {
      const at = turning + late;
      return { x: pedals.x + Math.cos(at) * 18, y: pedals.y + Math.sin(at) * 18 };
    };
    // Until it goes by itself he has a foot out: over the ground, and on it every time he stops.
    const downAt: Point = { x: x - 18 + stops * 26, y: ground - 11 - (1 - stops) * 17 };
    const near = crank(0);
    const far = crank(Math.PI);
    const hips = on(-36, 142);
    const flail = sway(t, 2.4) * 5 * shaky * (rides + stops * 1.6);
    const rider = body(
      pen,
      'him',
      {
        at: { x: hips.x, y: hips.y + stops * 6 },
        size,
        turn: 0.72,
        lean: 23 + flail * 0.7 - stops * 13,
        head: { turn: 0.76, nod: mix(9, -2, rides) + stops * 6, tilt: -lean * 0.7 - flail * 0.8 },
        face: { eyes: mix(1, blink(t, 3), rides), look: { x: 0.8, y: mix(0.7, 0.1, ease(t, 2.4, 3.4)) }, brow: -0.8, raise: 0.8 * stops + 0.3, smile: through(t, [0, -0.1], [0.5, -0.7], [2, -0.5], [2.9, -0.1], [3.8, 0.7]), mouth: 0.5 * stops, tongue: ease(rides, 0.35, 0.7) * (1 - ease(t, 3.2, 3.5)) },
        near: { ...bars, bend: { x: -0.2, y: 1 } },
        far: { x: bars.x + 5, y: bars.y - 2, bend: { x: -0.2, y: 1 } },
        nearFoot: { ...between(downAt, { x: near.x, y: near.y - 9 }, rides), bend: { x: 1, y: -0.2 } },
        farFoot: { x: far.x, y: far.y - 9, bend: { x: 1, y: -0.2 } }
      },
      HIM
    );
    rider.farArm();
    rider.farLeg();
    for (const [name, hub] of [['rear', rear], ['front', front]] as const) {
      pen.line(`${name}.tyre`, Array.from({ length: 17 }, (_, step) => from(hub, (step / 16) * 360, WHEEL - 3)), { ink: 'paper', size: 3.4, apart: 5 });
      for (const spoke of [0, 1, 2]) {
        const goes = (spin * 180) / Math.PI + spoke * 60;
        pen.line(`${name}.spoke-${spoke}`, [from(hub, goes, WHEEL - 8), from(hub, goes + 180, WHEEL - 8)], { ink: 'pale', size: 1.4, apart: 5.6 });
      }
    }
    frame('a', rear, pedals);
    frame('b', rear, on(-31, 104));
    frame('c', pedals, seat);
    frame('d', on(-30, 106), neck);
    frame('e', pedals, neck);
    frame('f', bars, front);
    pen.ribbon('bike.saddle', [on(-50, 126), on(-20, 124)], 5.4, DARK, {}, { pieces: 3 });
    rider.torso();
    rider.head();
    rider.nearLeg();
    rider.nearArm();
    pen.ribbon('bike.pedal', [{ x: near.x - 9, y: near.y }, { x: near.x + 9, y: near.y }], 3, PAPER, {}, { pieces: 3, fine: 1.4 });
  }
};

// ---------- The one who is just starting out: the ladder has lost its first rungs ----------

const BEGINNER: Look = { ...BOY, hairCloth: ORANGE, shirt: PAPER, sleeve: 0.5, head: 1.14 };
const RUNGS = 11;
const RUNG_GAP = 44;
/** The lowest one that is left. */
const LAST_RUNG = 6;
const rungAt = (index: number): number => 372 - index * RUNG_GAP;

const climbing: Scene = {
  lasts: 5,
  told: 2.8,
  best: 2,
  draw(pen, t) {
    const size = 0.84;
    const comes = through(t, [0, 0], [0.75, 142], [0.95, 146]);
    const start = 184;
    const jumps = [
      { from: 1.42, until: 1.98, high: 52 },
      { from: 2.55, until: 3.17, high: 66 }
    ] as const;
    const air = jumps.map(({ from: from0, until, high }) => Math.sin(clamp((t - from0) / (until - from0)) * Math.PI) * high);
    const up = Math.max(...air);
    const squat = Math.max(swell(t, 1.12, 1.36, 1.47), swell(t, 1.94, 2.04, 2.26), swell(t, 2.26, 2.49, 2.6), swell(t, 3.13, 3.24, 3.5));
    // The arms go up a little before the rest of him, and that is what lifts him.
    const reaches = Math.max(...jumps.map(({ from: from0, until }) => ease(t, from0 - 0.08, from0 + 0.24) * (1 - ease(t, until - 0.16, until + 0.14))));
    const gives = ease(t, 3.4, 4);
    pen.light({ at: { x: 460, y: -60 }, reach: 520, near: 0.6, rest: 0.3 });
    floor(pen, 'floor', FLOOR + 6, 360, 260);
    // What was the easy part comes off, from the bottom up.
    const goes = (index: number): number => 0.22 + index * 0.15;
    const [left, right] = [424, 506];
    const rail = (id: string, x: number): void => {
      bar(pen, `${id}.up`, { x, y: rungAt(LAST_RUNG) + 22 }, { x: x + 5, y: -96 }, 6.4, CANARY);
      bar(pen, `${id}.down`, { x, y: rungAt(LAST_RUNG) + 26 }, { x, y: FLOOR }, 6.4, CANARY, { blown: clamp((t - 0.35) / 1.05), wind: { x: 70, y: 210 } });
    };
    rail('left', left);
    rail('right', right);
    for (let index = 0; index < RUNGS; index += 1) {
      const y = rungAt(index);
      const drop = index < LAST_RUNG ? clamp((t - goes(index)) / 0.7) : 0;
      const falls = drop * drop * (FLOOR + 30 - y);
      const turn = drop * (index % 2 === 0 ? 34 : -42);
      const middle: Point = { x: 466 + drop * (index % 2 === 0 ? 24 : -20), y: Math.min(FLOOR + 4, y + falls) };
      const half = { x: Math.cos((turn * Math.PI) / 180) * 38, y: Math.sin((turn * Math.PI) / 180) * 38 };
      bar(pen, `rung-${index}`, { x: middle.x - half.x, y: middle.y - half.y }, { x: middle.x + half.x, y: middle.y + half.y }, 5.4, PAPER, { blown: index < LAST_RUNG ? clamp((t - goes(index) - 0.42) / 0.75) : 0, wind: { x: 40, y: 40 } });
    }
    const walk = walking(start + comes, comes, FLOOR, size, 1);
    const stands = ease(t, 0.8, 1);
    const x = start + comes + ease(t, 1.1, 1.4) * 34;
    const feet = planted(x, FLOOR - up, size, 13);
    const hips: Point = { x, y: mix(walk.at.y, FLOOR - 109 * size, stands) - up + squat * 19 };
    const kid = body(
      pen,
      'kid',
      {
        at: hips,
        size,
        turn: 0.44,
        lean: mix(5, 2, stands) + squat * 12 - gives * 1,
        hunch: 0.2 * squat + 0.32 * gives,
        head: { turn: 0.48, nod: through(t, [0, -10], [1, -17], [1.4, -8], [1.7, -20], [2.2, -12], [2.8, -22], [3.4, -10], [4, 12], [4.6, 14]), tilt: walk.swing * 2 * (1 - stands) },
        face: {
          eyes: Math.min(blink(t, 2), 1),
          look: { x: 0.6, y: mix(-0.9, 0.6, gives) },
          brow: through(t, [0, 0], [0.7, 0], [1, -0.8], [1.3, 0.5], [1.9, 0.3], [2.5, 0.8], [3.3, -1]),
          raise: through(t, [0, 0.4], [0.9, 1], [1.3, 0.1], [3.3, 0.4]),
          smile: through(t, [0, 0.9], [0.5, 0.8], [0.95, -0.4], [2.4, -0.2], [3.4, -0.8]),
          mouth: 0.4 * swell(t, 0.7, 0.95, 1.3)
        },
        near: { x: mix(hips.x - 26 - walk.swing * 16 * (1 - stands), hips.x - 40, squat), y: hips.y - 6 + squat * 4 - reaches * 40 },
        far: { x: mix(hips.x + 24 + walk.swing * 16 * (1 - stands), hips.x + 78, reaches), y: mix(hips.y - 4, hips.y - 118, reaches), bend: { x: 0.6, y: 1 }, turn: -10 * reaches },
        nearFoot: stands < 1 ? { ...walk.nearFoot } : { ...feet.nearFoot, turn: up > 3 ? 34 : 0 },
        farFoot: stands < 1 ? { ...walk.farFoot } : { ...feet.farFoot, turn: up > 3 ? 34 : 0 }
      },
      BEGINNER
    );
    kid.farArm();
    kid.legs();
    pen.ribbon('bag', [{ x: kid.neck.x - 22, y: kid.neck.y + 14 }, { x: hips.x - 24, y: hips.y - 8 }], (along) => mix(13, 18, along), RED, {}, { pieces: 5 });
    kid.torso();
    kid.head();
    kid.nearArm();
    pen.specks('miss', 10, (index) => {
      const life = clamp((t - 2.84) / 0.6);
      if (life <= 0 || life >= 1) return null;
      return { ...from({ x: 440, y: 144 }, 200 + index * 14, 10 + thrown(life, 0, 1) * 34), size: 2.4 * (1 - life), ink: 'paper' };
    });
  }
};

// ---------- If nobody learns, one day nobody knows ----------

const GHOST: Cloth = { ...flat('pale', 0.3), least: 0.2 };
const NEXT: Look = { hair: 'short', hairCloth: GHOST, shirt: GHOST, legs: GHOST, shoes: GHOST, sleeve: 1, skin: { ...flat('pale', 0.55), least: 0.2 } };

const leaving: Scene = {
  lasts: 5.4,
  told: 3,
  best: 1.1,
  draw(pen, t) {
    const size = 1.2;
    const gives = settle(t, 0.05, 0.75, 0.7) * (1 - ease(t, 2.5, 3.2));
    const keeps = ease(t, 2.5, 3.3);
    // It gets smaller while nobody comes, and one breath is enough.
    const life = through(t, [0, 1], [1.4, 0.94], [2.4, 0.6], [3.2, 0.42], [4.1, 0.24], [4.45, 0]) * (1 + 0.09 * sway(t, 3.1) + 0.06 * sway(t, 5.3));
    const bowl: Point = { x: mix(292, 338, gives), y: mix(276, 254, gives) + keeps * 4 };
    const flame: Point = { x: bowl.x, y: bowl.y - 20 };
    pen.light({ at: { x: flame.x + 2, y: flame.y - 8 }, reach: mix(24, 250, clamp(life)), near: 0.5, rest: 0.13, ink: life > 0.12 ? 'canary' : 'pale', dim: 'pale' });
    floor(pen, 'floor', FLOOR + 5, 280, 240);
    // The ones who would have come next. They are not there.
    [
      { id: 'next-a', x: 474, size: 1, late: 1.05 },
      { id: 'next-b', x: 588, size: 0.94, late: 0.55 }
    ].forEach(({ id, x, size: tall, late }) => {
      const legs = standing(x, FLOOR, tall, 16, -1);
      body(
        pen,
        id,
        {
          ...legs,
          size: tall,
          turn: -0.5,
          lean: 6,
          head: { turn: -0.52, nod: 8 },
          face: { eyes: 0.06, smile: 0.2 },
          near: { x: x - 44, y: legs.at.y - 46, bend: { x: 0.3, y: 1 } },
          far: { x: x - 72 * tall, y: legs.at.y - 50, bend: { x: 0.2, y: 1 } }
        },
        NEXT,
        { blown: clamp((t - late) / 1.5), wind: { x: 190, y: -90 }, loose: 2.4 }
      ).all();
    });
    const legs = standing(206, FLOOR, size, 18);
    const old = body(
      pen,
      'him',
      {
        ...legs,
        at: { x: legs.at.x + gives * 10, y: legs.at.y + 4 + breath(t, 0.2) * 1.2 },
        size,
        turn: 0.5,
        lean: mix(6, 11, gives) + keeps * 5,
        hunch: mix(0.46, 0.56, keeps),
        head: { turn: 0.54, nod: through(t, [0, 10], [0.7, -6], [2.3, -8], [3.2, 22], [5.4, 24]), tilt: through(t, [0, 0], [1.6, 0], [2.2, -5], [3.4, 3]) },
        face: { eyes: Math.min(blink(t, 4), mix(1, 0.56, keeps)), look: { x: 0.7, y: mix(-0.1, 0.8, keeps) }, brow: -0.6 - 0.4 * ease(t, 1.4, 2.4), raise: through(t, [0, 0.3], [0.8, 0.8], [2.2, 0.6], [3.2, 0]), smile: through(t, [0, 0.4], [1, 0.6], [2, -0.2], [3, -0.7]) },
        near: { x: bowl.x - 20, y: bowl.y + 12, bend: { x: -0.2, y: 1 }, turn: -14 },
        far: { x: mix(bowl.x - 6, bowl.x + 20, keeps), y: mix(bowl.y + 10, bowl.y - 20, keeps), bend: { x: 0.2, y: 1 }, turn: mix(-14, -76, keeps) }
      },
      { ...MASTER, beard: true }
    );
    old.legs();
    old.torso();
    old.head();
    if (keeps < 0.5) old.farArm();
    const lean = sway(t, 0.9) * 5 + gives * 2;
    const high = 58 * Math.max(0.02, life);
    pen.ribbon('flame', [{ x: flame.x, y: flame.y + 4 }, { x: flame.x + lean * 0.3, y: flame.y - high * 0.42 }, { x: flame.x + lean, y: flame.y - high }], (along) => Math.max(0.6, 15 * Math.min(1, life * 1.1) * Math.sin(Math.PI * clamp(along * 0.86 + 0.14)) ** 0.9), (along, across) => (along < 0.5 && Math.abs(across) < 0.5 ? flat('paper', 1) : flat('canary', 1)), {}, { pieces: 9, fine: 1.4 });
    pen.ribbon('bowl', [{ x: bowl.x - 20, y: bowl.y - 8 }, { x: bowl.x, y: bowl.y }, { x: bowl.x + 20, y: bowl.y - 8 }], 8, ORANGE, {}, { pieces: 7, fine: 1.2 });
    if (keeps >= 0.5) old.farArm();
    old.nearArm();
    pen.specks('embers', 26, (index) => {
      const goes = (t * 0.5 + index / 26) % 1;
      return { x: flame.x + Math.sin(goes * 7 + index) * (6 + goes * 20), y: flame.y - 30 - goes * 130, size: 2.2 * (1 - goes) * clamp(life * 1.2), ink: 'canary' };
    });
    // Then there is only smoke.
    const smokes = clamp((t - 4.42) / 0.9);
    pen.line('smoke', Array.from({ length: 7 }, (_, step) => ({ x: flame.x + Math.sin(step * 1.1 - t * 2) * step * 2.6, y: flame.y - step * 17 })), { ink: 'paper', size: 2.5, apart: 5.4, until: smokes });
  }
};

// ---------- Twice as much, for the same: the wheel speeds up and what hangs from it does not ----------

const HUB: Point = { x: 326, y: 216 };
const RIM = 190;
const COIN: Form = {
  box: { left: -22, top: -22, width: 44, height: 44 },
  pieces: [
    { d: disc(0, 0, 20), cloth: { lit: 'paper', base: 'canary', shade: 'orange', least: 0.4 }, round: 5 },
    { d: disc(0, 0, 11), cloth: { lit: 'canary', base: 'orange', shade: 'orange', flat: 0.7 }, round: 0 }
  ],
  fine: 1.4
};

const running: Scene = {
  lasts: 5,
  told: 2.5,
  best: 2.6,
  draw(pen, t) {
    const size = 0.98;
    const doubles = 1.36;
    const slow = 236;
    // How far he has run. From one moment on, twice as fast.
    const faster = Math.max(0, t - doubles);
    const gone = t * slow + faster * slow * ease(faster, 0, 0.5) * 0.98;
    const pushes = ease(t, doubles, doubles + 0.4);
    const late = ease(t, doubles, 4);
    const turn = gone / RIM;
    const jolt = swell(t, doubles - 0.02, doubles + 0.07, doubles + 0.42);
    pen.view({ at: { x: 330, y: 220 - jolt * 5 } });
    pen.light({ at: { x: -0.45, y: -0.8 }, near: 0.62, rest: 0.32 });
    bar(pen, 'stand-a', HUB, { x: HUB.x - 128, y: FLOOR + 14 }, 6, PALE);
    bar(pen, 'stand-b', HUB, { x: HUB.x + 128, y: FLOOR + 14 }, 6, PALE);
    const stripes: Pattern = (along) => ((((Math.floor((along - turn / (Math.PI * 2)) * 44) % 2) + 2) % 2) === 0 ? PAPER : { lit: 'orange', base: 'orange', shade: 'orange', least: 0.3 });
    pen.ribbon('wheel', Array.from({ length: 33 }, (_, step) => from(HUB, (step / 32) * 360 - 90, RIM)), 9.5, stripes, {}, { cut: true, pieces: 46, close: true });
    for (const spoke of [0, 1, 2, 3]) {
      const goes = (turn * 180) / Math.PI + spoke * 45;
      pen.line(`spoke-${spoke}`, [from(HUB, goes, RIM - 12), from(HUB, goes + 180, RIM - 12)], { ink: 'pale', size: 1.5, apart: 8 });
    }
    const ground = HUB.y + RIM - 9;
    const x = 300 + pushes * -12 + sway(t, 0.7) * 5;
    const legs = runningLegs(x, gone, ground, size, 1);
    const coin: Point = { x: 446 + Math.sin(t * 5.5) * 5 * (1 + pushes), y: 188 };
    const wants = 0.5 + 0.5 * sway(t, 0.75);
    const him = body(
      pen,
      'him',
      {
        ...legs,
        size,
        turn: 0.66,
        lean: mix(13, 25, pushes),
        hunch: 0.12 + 0.14 * late,
        head: { turn: 0.7, nod: mix(-4, 4, late), tilt: legs.swing * 3, wind: 0.5 + 0.4 * pushes },
        face: { eyes: mix(1, 0.6, late), look: { x: 0.9, y: -0.3 }, brow: mix(-0.2, -1, pushes), raise: 0.5 * jolt + 0.3, smile: mix(0.1, -0.8, pushes), mouth: 0.24 + 0.34 * late },
        near: { x: legs.at.x - 6 - legs.swing * 36, y: legs.at.y - 44 - Math.max(0, -legs.swing) * 14, bend: { x: -1, y: 0.5 }, turn: -30 },
        far: { x: mix(legs.at.x + 30 + legs.swing * 34, coin.x - 26, wants * 0.8), y: mix(legs.at.y - 46, coin.y + 12, wants * 0.8), bend: { x: 0.2, y: 1 } }
      },
      HIM
    );
    him.farArm();
    him.farLeg();
    him.nearLeg();
    him.torso();
    him.head();
    him.nearArm();
    pen.line('string', [{ x: HUB.x, y: HUB.y - 104 }, { x: 446, y: 82 }, { x: coin.x, y: coin.y - 22 }], { ink: 'canary', size: 1.8, apart: 5.4 });
    pen.form('coin', COIN, { ...coin, size: 1.1, turn: Math.sin(t * 5.5) * 8 });
    pen.specks('sweat', 26, (index) => {
      const life = (t * mix(1.3, 2, pushes) + index / 26) % 1;
      return { x: him.headAt.x - 30 - life * (60 + (index % 5) * 9), y: him.headAt.y - 30 + ((index * 13) % 40) + life * life * 40, size: 3 * (1 - life) * mix(0.25, 1, pushes), ink: 'paper' };
    });
    const pops = settle(t, doubles, doubles + 0.3, 2.4);
    word(pen, 'twice', 'x2', { x: 90 - pops * 8, y: 66 }, 40 * Math.max(0.01, pops), 'canary', t < doubles ? 0 : 1, 0.12);
    ring(pen, 'faster', { x: 112, y: 46 }, clamp((t - doubles) / 0.8), 120, 'canary', 40);
  }
};

// ---------- Then who decided it? ----------

const BOSS: Look = { hair: 'old', hairCloth: DARK, shirt: { lit: 'paper', base: 'paper', shade: 'pale', least: 0.3 }, legs: DARK, shoes: DARK, sleeve: 0.86, head: 1.1 };
const THRONE: Form = {
  box: { left: -122, top: -172, width: 244, height: 300 },
  pieces: [
    { d: box(-108, -168, 216, 256, 66), cloth: { lit: 'over', base: 'over', shade: 'over' }, round: 26 },
    { d: `${box(-118, 8, 36, 88, 16)} ${box(82, 8, 36, 88, 16)}`, cloth: { lit: 'orange', base: 'red', shade: 'red', least: 0.36 }, round: 12 },
    { d: box(-94, 66, 188, 36, 16), cloth: { lit: 'over', base: 'over', shade: 'over' }, round: 12 }
  ],
  fine: 0.5
};
const CUSHIONED: Form = {
  box: THRONE.box,
  pieces: [
    { d: box(-108, -168, 216, 256, 66), cloth: { lit: 'orange', base: 'red', shade: 'red', least: 0.36 }, round: 26 },
    { d: box(-84, -146, 168, 214, 48), cloth: { lit: 'red', base: 'red', shade: 'red', gain: 0.8, least: 0.3 }, round: 0 },
    { d: box(-94, 56, 188, 38, 16), cloth: { lit: 'orange', base: 'red', shade: 'red', least: 0.36 }, round: 14 }
  ],
  fine: 0.5
};

const unseen: Scene = {
  lasts: 4.8,
  told: 2.4,
  best: 2.5,
  draw(pen, t) {
    // The back of a big chair, and it turns round.
    const turns = ease(t, 0.7, 1.5);
    const isFront = turns > 0.5;
    const wide = Math.max(0.07, Math.abs(Math.cos(turns * Math.PI)));
    const seen = settle(t, 1.5, 1.95, 1.2);
    const shrinks = ease(t, 2.3, 2.9);
    const shivers = sway(t, 9) * 0.9 * ease(t, 1.7, 2.2);
    pen.view({ at: { x: 330, y: 214 }, zoom: mix(1.1, 1, ease(t, 0, 1.4)) });
    pen.light({ at: { x: 330, y: isFront ? -40 : 420 }, reach: 420, near: 0.6, rest: 0.34 });
    floor(pen, 'floor', FLOOR + 6, 330, 240);
    // While nobody can see him, everything trembles around him.
    pen.specks('threat', 200, (index) => {
      const wave = index % 4;
      const life = (t * 0.5 + wave / 4) % 1;
      const place = from({ x: 330, y: 250 }, 176 + (Math.floor(index / 4) / 49) * 188, 150 + life * 210);
      return { ...place, size: 4.6 * Math.sin(Math.PI * clamp(life * 0.92 + 0.08)) * (1 - ease(t, 0.75, 1.25)), ink: wave % 2 === 0 ? 'red' : 'orange' };
    });
    bar(pen, 'post', { x: 330, y: 316 }, { x: 330, y: 384 }, 9, PALE);
    pen.ribbon('foot', [{ x: 250, y: 404 }, { x: 330, y: 384 }, { x: 410, y: 404 }], 7, PALE, {}, { pieces: 9 });
    pen.form('front', CUSHIONED, { x: 330, y: 206, size: isFront ? Math.sqrt(wide) : 0.001, squash: wide });
    pen.form('back', THRONE, { x: 330, y: 206, size: isFront ? 0.001 : Math.sqrt(wide), squash: wide });
    const size = 0.72;
    const shown = isFront ? clamp((wide - 0.3) / 0.6) : 0;
    const hips: Point = { x: 330 + shivers * 0.6, y: 262 };
    const boss = body(
      pen,
      'boss',
      {
        at: hips,
        size: size * mix(0.94, 1, shown),
        turn: 0.06,
        hunch: 0.3 + shrinks * 0.3,
        head: { turn: through(t, [1.4, -0.3], [1.9, 0.3], [2.2, 0], [4.8, 0]), nod: 6 + shrinks * 10, tilt: shivers },
        face: { eyes: 1, look: { x: through(t, [1.4, -0.7], [1.9, 0.7], [2.2, 0], [4.8, 0]), y: -0.5 }, brow: -1, raise: 0.6 + seen * 0.4, smile: -0.8 },
        near: { x: 330 - 25 + shivers, y: 240 - shrinks * 4, bend: { x: -1, y: 0.4 }, turn: 30 },
        far: { x: 330 + 25 + shivers, y: 240 - shrinks * 4, bend: { x: 1, y: 0.4 }, turn: -30 },
        nearFoot: { x: 330 - 20, y: 266, bend: { x: -0.35, y: -1 } },
        farFoot: { x: 330 + 20, y: 266, bend: { x: 0.35, y: -1 } }
      },
      BOSS,
      { shown: shown > 0.5 ? 1 : 0 }
    );
    boss.torso();
    boss.head();
    boss.legs();
    boss.farArm();
    boss.nearArm();
  }
};

// ---------- Then why is nobody happy? They are all under the same cloud, and each one thinks it is only theirs ----------

const WET: readonly { readonly id: string; readonly x: number; readonly size: number; readonly side: 1 | -1; readonly look: Look }[] = [
  { id: 'one', x: 82, size: 0.92, side: 1, look: ANIMATOR },
  { id: 'three', x: 438, size: 0.98, side: -1, look: VOICE },
  { id: 'four', x: 582, size: 0.84, side: -1, look: BEGINNER }
];

/** How wide and how tall each lump is: the ones on top from left to right, the ones below on the way back. */
const PUFFS = [[104, 15], [150, 30], [96, 17], [188, 36], [142, 21]] as const;
const BELLIES = [[72, 11], [96, 17], [84, 13], [122, 20], [92, 14], [128, 21], [86, 12]] as const;
/** Wide enough for all of them. */
const OVERCAST: Form = {
  box: { left: -372, top: -50, width: 744, height: 92 },
  pieces: [
    {
      d: `M-340 -14 ${PUFFS.map(([wide, tall]) => `a${wide / 2} ${tall} 0 0 1 ${wide} 0`).join(' ')} a26 14 0 0 1 0 28 ${BELLIES.map(([wide, deep]) => `a${wide / 2} ${deep} 0 0 1 ${-wide} 0`).join(' ')} a26 14 0 0 1 0 -28Z`,
      cloth: { lit: 'paper', base: 'pale', shade: 'pale', least: 0.3 },
      round: 20
    }
  ],
  fine: 0.56
};

const raining: Scene = {
  lasts: 4.8,
  told: 2.4,
  best: 2.4,
  draw(pen, t) {
    pen.light({ at: { x: 0, y: -1 }, near: 0.5, rest: 0.26, dim: 'pale' });
    floor(pen, 'floor', FLOOR + 6, 330, 330);
    // Straight down, on everybody.
    pen.specks('rain', 480, (index) => {
      const drop = Math.floor(index / 4);
      const step = index % 4;
      const x = hashed(drop) * 700 - 20;
      const life = (t * mix(1.05, 1.5, hashed(drop + 0.3)) + hashed(drop + 0.6)) % 1;
      return { x, y: 84 + life * 330 - step * 5.4, size: (2.3 - step * 0.42) * clamp(life * 12) * clamp((1 - life) * 16), ink: 'pale' };
    });
    WET.forEach(({ id, x, size, side, look }, index) => {
      const legs = standing(x, FLOOR, size, 14, side);
      const sighs = breath(t + index * 0.7, 0.25);
      body(
        pen,
        id,
        {
          ...legs,
          at: { x: legs.at.x, y: legs.at.y + 3 + sighs * 1.2 },
          size,
          turn: side * 0.4,
          lean: 4,
          hunch: 0.5 + sighs * 0.04,
          head: { turn: side * 0.44, nod: 23 + sighs * 2 },
          face: { eyes: Math.min(blink(t, index + 2), 0.5), look: { x: 0, y: 0.9 }, brow: -0.8, smile: -0.7 },
          near: { x: x - side * 24 * size, y: legs.at.y + 8 },
          far: { x: x + side * 28 * size, y: legs.at.y + 8 }
        },
        look
      ).all();
    });
    // He is the one who looks up, and sees the others.
    const looks = ease(t, 0.75, 1.15);
    const size = 1.04;
    const legs = standing(262, FLOOR, size, 15);
    const holds = settle(t, 2.7, 3.3, 0.9);
    body(
      pen,
      'him',
      {
        ...legs,
        size,
        turn: 0.3,
        hunch: mix(0.5, 0.16, looks),
        head: { turn: through(t, [0, 0.34], [0.8, 0.34], [1.2, -0.56], [1.8, -0.56], [2.2, 0.6], [2.9, 0.6], [3.4, 0.1]), nod: through(t, [0, 23], [0.8, 20], [1.2, 2], [2.8, 0], [3.4, -17]) },
        face: { eyes: mix(0.5, blink(t, 1), looks), look: { x: through(t, [0, 0], [0.9, 0], [1.2, -0.8], [1.8, -0.8], [2.2, 0.8], [2.9, 0.8], [3.4, 0]), y: through(t, [0, 0.9], [1.1, 0], [2.9, 0], [3.4, -0.9]) }, brow: -0.9, raise: looks * 0.7, smile: -0.5 },
        near: { x: 262 - 26 * size, y: legs.at.y + 6 },
        far: { x: mix(262 + 32 * size, 338, holds), y: mix(legs.at.y + 6, legs.at.y - 46, holds), bend: { x: 0.3, y: 1 }, turn: -30 * holds }
      },
      HIM
    ).all();
    pen.specks('splashes', 60, (index) => {
      const life = (t * 1.7 + hashed(index)) % 1;
      const x = hashed(index + 0.5) * 690 - 15;
      return { x: x + (index % 2 === 0 ? 1 : -1) * life * 8, y: FLOOR + 4 - Math.sin(life * Math.PI) * 7, size: 1.6 * (1 - life), ink: 'paper' };
    });
    pen.form('cloud', OVERCAST, { x: 330 + sway(t, 0.1) * 8, y: 42 + sway(t, 0.17) * 2 });
  }
};

export const DUSK = { studio, wobbling, climbing, leaving, running, unseen, raining };
