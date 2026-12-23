// What he is afraid to lose, what is hard, and what she is. She has just taken him off the ground.

import type { Point } from '../shapes';
import { blink, body, breath, HIM, PALE } from './cast';
import { DESK_Y, floor, FLOOR, KEYS, office, seatedAt, sitting } from './desk';
import { standing } from './gait';
import type { Cloth, Scene } from './pen';
import { between, hand, herHand, sideLaptop } from './props';
import { glint, ring } from './things';
import { clamp, ease, mix, settle, sway, swell, through } from './time';

// ---------- He thought while he typed: every key sends up a light, and the lights end up being an idea ----------

/** Where each one stays, and the one it hangs from. */
const IDEA: readonly { readonly at: Point; readonly to: number }[] = [
  { at: { x: 262, y: 196 }, to: 0 },
  { at: { x: 206, y: 158 }, to: 0 },
  { at: { x: 304, y: 142 }, to: 0 },
  { at: { x: 146, y: 126 }, to: 1 },
  { at: { x: 230, y: 98 }, to: 1 },
  { at: { x: 326, y: 78 }, to: 2 },
  { at: { x: 92, y: 74 }, to: 3 },
  { at: { x: 176, y: 48 }, to: 4 },
  { at: { x: 268, y: 32 }, to: 4 }
];
const LEAVES_EVERY = 0.24;
const FLIGHT = 0.5;

const thinking: Scene = {
  lasts: 4.2,
  told: 3.2,
  best: 3.1,
  draw(pen, t) {
    const done = 0.12 + IDEA.length * LEAVES_EVERY + FLIGHT;
    const works = 1 - ease(t, done - 0.3, done);
    const tap = (phase: number): number => Math.max(0, sway(t, 4.2, phase)) * works;
    const got = settle(t, done - 0.1, done + 0.4, 1.2);
    pen.light({ at: { x: 250, y: 150 }, reach: mix(230, 420, clamp(t / done)), near: 0.55, rest: 0.24 });
    floor(pen, 'floor', FLOOR + 6, 330, 270);
    office(pen, 470);
    const him = body(
      pen,
      'him',
      sitting(470, t, {
        lean: mix(13, 6, got),
        hunch: mix(0.34, 0.12, got),
        head: { turn: -0.58, nod: mix(2, -13, ease(t, 0.2, 1.4)), tilt: sway(t, 0.4) * 2 },
        face: { eyes: Math.min(blink(t, 4), 0.95), look: { x: mix(-0.6, -0.75, got), y: mix(0.1, -0.75, ease(t, 0.2, 1)) }, smile: mix(0.25, 0.95, ease(t, 0.4, done)), raise: 0.45 * ease(t, 0.3, 1.2) + 0.4 * got, brow: -0.1 },
        near: { x: KEYS.x + 16 + tap(0.25) * 3, y: KEYS.y - 18 - tap(0) * 10, turn: 18 },
        far: { x: KEYS.x - 12 - tap(0.7) * 3, y: KEYS.y - 18 - tap(0.5) * 10, turn: 18 }
      }),
      HIM
    );
    seatedAt(him, () => sideLaptop(pen, 'laptop', { x: 236, y: DESK_Y - 10 }, 1, 1.12));
    // The threads first, so the lights are over them.
    const lands = (index: number): number => 0.12 + index * LEAVES_EVERY + FLIGHT;
    IDEA.forEach(({ at, to }, index) => {
      const root = IDEA[to]?.at ?? at;
      if (index > 0) pen.line(`thread-${index}`, [root, at], { ink: 'pale', size: 1.7, apart: 5.6, until: ease(t, lands(index) - 0.05, lands(index) + 0.3), shown: t < lands(index) - 0.05 ? 0 : 1 });
    });
    IDEA.forEach(({ at }, index) => {
      const left = lands(index) - FLIGHT;
      const gone = clamp((t - left) / FLIGHT);
      const key: Point = { x: KEYS.x + (index % 2 === 0 ? 10 : -14), y: KEYS.y - 6 };
      const eased = 1 - (1 - gone) ** 2.2;
      const bent = Math.sin(gone * Math.PI) * (index % 2 === 0 ? 34 : -22);
      const place = between(key, at, eased);
      // When the last one is up, a wave of light goes through all of them.
      const last = swell(t, done + index * 0.045, done + 0.14 + index * 0.045, done + 0.5 + index * 0.045);
      const size = gone === 0 ? 0 : gone < 1 ? mix(3, 5, gone) : 6.4 + 4 * swell(t, lands(index), lands(index) + 0.08, lands(index) + 0.34) + last * 4 + sway(t, 0.5, index * 0.3) * 0.6;
      pen.dot(`idea-${index}`, place.x + bent, place.y, size, index % 3 === 1 ? 'paper' : 'canary');
      pen.specks(`idea-${index}.tail`, 5, (step) => {
        const late = clamp((t - left - 0.035 * (step + 1)) / FLIGHT);
        if (late <= 0 || gone >= 1) return null;
        const spot = between(key, at, 1 - (1 - late) ** 2.2);
        return { x: spot.x + Math.sin(late * Math.PI) * (index % 2 === 0 ? 34 : -22), y: spot.y, size: 2.6 * (1 - step / 6), ink: 'canary' };
      });
    });
    ring(pen, 'got', IDEA[4]?.at ?? KEYS, clamp((t - done) / 0.9), 190, 'canary', 54);
  }
};

// ---------- Which one is the hard part? Many ways out, and nothing that says which ----------

/** Roads on flat ground, from his feet to the horizon: how far to the side each one ends, and how much it winds. */
const HORIZON = 226;
const WAYS: readonly { readonly out: number; readonly winds: number }[] = [
  { out: -300, winds: 40 },
  { out: -116, winds: -40 },
  { out: 116, winds: 40 },
  { out: 300, winds: -40 }
];
const DEEPEST = 13;
/** A place on the ground: this far away, 1 being right here, and this much to the side. */
const onTheGround = (deep: number, aside: number): Point => ({ x: 330 + aside / deep, y: HORIZON + 216 / deep });
const alongTheWay = ({ out, winds }: (typeof WAYS)[number], share: number): Point => {
  const deep = 1 + (DEEPEST - 1) * share ** 2.4;
  return onTheGround(deep, out * (deep - 1) + winds * Math.sin(share * Math.PI) * deep ** 0.6);
};
const roadHalf = (share: number): number => Math.max(1.6, 34 / (1 + (DEEPEST - 1) * share ** 2.4));
/** The order they light up in. */
const TRIES = [0, 3, 1, 2] as const;
const PATH: Cloth = { lit: 'pale', base: 'pale', shade: 'pale', flat: 0.26, least: 0.16 };
const PATH_LIT: Cloth = { lit: 'paper', base: 'canary', shade: 'canary', flat: 0.86, least: 0.3 };

const choosing: Scene = {
  lasts: 4,
  told: 3.1,
  best: 2.4,
  draw(pen, t) {
    const looksAt = through(t, [0, 2], [0.35, 2.62], [0.75, 2.62], [1.05, 1.38], [1.5, 1.38], [1.8, 2.24], [2.1, 2.24], [2.35, 1.76], [2.75, 1.76], [3.2, 2]);
    pen.specks('horizon', 110, (index) => {
      const along = index / 109;
      return { x: mix(-10, 670, along), y: HORIZON + 14, size: 1.6 * Math.sin(along * Math.PI) ** 0.6, ink: 'pale' };
    });
    WAYS.forEach((way, index) => {
      const turn = TRIES.findIndex((one) => one === index);
      const from0 = 0.18 + turn * 0.66;
      const lit = swell(t, from0, from0 + 0.3, from0 + 1.1);
      const front = ease(t, from0, from0 + 0.42);
      const points = Array.from({ length: 12 }, (_, step) => alongTheWay(way, step / 11));
      const end = points.at(-1) ?? { x: 330, y: HORIZON };
      // The light runs along it to the end, where there is a star that says nothing.
      pen.ribbon(`way-${index}`, points, (along) => roadHalf(along), (along) => (lit > 0.06 && along < front && along > front - 0.25 - lit ? PATH_LIT : PATH), {}, { pieces: 22, cut: true });
      glint(pen, `end-${index}`, { x: end.x, y: end.y - 34 }, 0.6 + lit * 1.3, lit > 0.3 ? 'paper' : 'pale', lit * 30);
    });
    const shrug = settle(t, 2.75, 3.2, 1.3);
    const size = 0.98;
    const x = 330 + through(t, [0, 0], [0.5, -5], [1.3, 5], [2, -3], [2.6, 3], [3.2, 0]);
    const legs = standing(330, FLOOR + 6, size, 15);
    const itch = ease(t, 0.7, 1.1) * (1 - ease(t, 2.5, 2.9));
    const hips: Point = { x, y: legs.at.y + breath(t) * 1.4 };
    const side = (out: number, high: number): Point => ({ x: x + out * size, y: hips.y - high * size });
    pen.light({ at: { x: mix(-0.6, 0.6, clamp((2.7 - looksAt) / 1.4)), y: -0.8 }, near: 0.5, rest: 0.3 });
    const him = body(
      pen,
      'him',
      {
        ...legs,
        at: hips,
        size,
        turn: 0.12,
        lean: (looksAt - 2) * -4,
        head: { turn: looksAt, tilt: (looksAt - 2) * -9, nod: -5 },
        near: shrug > 0.02 ? { ...between(side(-31, 2), side(-56, 44), shrug), bend: { x: -0.5, y: 1 }, turn: -40 * shrug } : side(-31, 2),
        far: { ...between(between(side(34, 0), side(15, 128), itch), side(56, 44), shrug), y: mix(mix(hips.y, hips.y - 128 * size, itch), hips.y - 44 * size, shrug) + sway(t, 5) * 4 * itch * (1 - shrug), bend: { x: 1, y: 0.2 } }
      },
      HIM
    );
    him.legs();
    him.torso();
    him.nearArm();
    him.head();
    him.farArm();
  }
};

// ---------- What is she? Her hand and his, about to touch ----------

const asking: Scene = {
  lasts: 4.2,
  told: 2.7,
  best: 2.35,
  draw(pen, t) {
    // He reaches out, thinks better of it, and it is her who comes the rest of the way.
    const comes = settle(t, 0, 0.55, 0.7);
    const doubts = swell(t, 0.6, 0.95, 1.6);
    const goes = ease(t, 1.45, 2.05);
    const hers = settle(t, 0.75, 1.75, 0.6);
    const touch: Point = { x: 336, y: 206 };
    const near = clamp((t - 2.05) / 1.1);
    const glows = ease(t, 1.7, 2.2);
    pen.veil({ at: { x: 330, y: 205 }, wide: 420, tall: 320, soft: 0.36 });
    pen.light({ at: { x: touch.x, y: touch.y - 6 }, reach: mix(60, 150, glows), near: 0.4, rest: mix(0.44, 0.34, glows), ink: glows > 0.3 ? 'canary' : 'paper' });
    const float = sway(t, 0.27) * 3;
    hand(
      pen,
      'his',
      {
        at: { x: mix(40, 163, comes) - doubts * 20 + goes * 7, y: mix(372, 258, comes) + doubts * 9 + float },
        turn: mix(-10, -17, comes) + doubts * 5,
        size: 2,
        curl: [mix(0.2, 0.06, goes) + doubts * 0.22, 0.42 + doubts * 0.12, 0.6 + doubts * 0.1, 0.72],
        thumb: 0.62,
        spread: 0.7,
        arm: [{ x: -96, y: 392 }, { x: 30, y: 322 + doubts * 8 }]
      },
      { lit: 'paper', base: 'paper', shade: 'orange', gain: 1.12, least: 0.36 },
      {},
      PALE
    );
    herHand(
      pen,
      'her',
      {
        at: { x: mix(720, 508, hers), y: mix(-10, 158, hers) - float * 0.8 },
        turn: 163 + sway(t, 0.21, 0.3) * 1.6,
        size: 1.94,
        curl: [mix(0.34, 0.05, ease(t, 1.1, 2)), 0.36, 0.5, 0.6],
        thumb: 0.62,
        flip: true,
        spread: 0.8,
        arm: [{ x: 760, y: 6 }]
      },
      t
    );
    glint(pen, 'spark', touch, swell(t, 2, 2.14, 2.6) * 2.1 + glows * 0.55 * (0.8 + 0.2 * sway(t, 1.1)), 'paper', t * 26);
    ring(pen, 'wave-a', touch, near, 230, 'paper', 60);
    ring(pen, 'wave-b', touch, clamp((t - 2.32) / 1.2), 300, 'canary', 60);
  }
};

export const ALOFT = { thinking, choosing, asking };
