// What he is afraid to lose, what is hard, and what she is. She has just taken him off the ground.

import type { Point } from '../shapes';
import { blink, body, HIM, PALE } from './cast';
import { DESK_Y, floor, FLOOR, KEYS, office, seatedAt, sitting } from './desk';
import { cue } from './heard';
import type { Scene } from './pen';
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
const landsAt = (index: number): number => 0.12 + index * LEAVES_EVERY + FLIGHT;
const DONE = landsAt(IDEA.length);
/** An idea goes up, but not straight up. */
const THOUGHT = [1, 3, 2, 4, 5, 4, 6, 8, 9] as const;

const thinking: Scene = {
  lasts: 4.2,
  told: 3.2,
  best: 3.1,
  heard: [...THOUGHT.map((take, index) => cue(landsAt(index), 'note', { take, level: 0.8 })), ...[2, 5, 8].map((take, index) => cue(DONE + index * 0.05, 'note', { take }))],
  draw(pen, t) {
    const works = 1 - ease(t, DONE - 0.3, DONE);
    const tap = (phase: number): number => Math.max(0, sway(t, 4.2, phase)) * works;
    const got = settle(t, DONE - 0.1, DONE + 0.4, 1.2);
    pen.light({ at: { x: 250, y: 150 }, reach: mix(230, 420, clamp(t / DONE)), near: 0.55, rest: 0.24 });
    floor(pen, 'floor', FLOOR + 6, 330, 270);
    office(pen, 470);
    const him = body(
      pen,
      'him',
      sitting(470, t, {
        lean: mix(13, 6, got),
        hunch: mix(0.34, 0.12, got),
        head: { turn: -0.58, nod: mix(2, -13, ease(t, 0.2, 1.4)), tilt: sway(t, 0.4) * 2 },
        face: { eyes: Math.min(blink(t, 4), 0.95), look: { x: mix(-0.6, -0.75, got), y: mix(0.1, -0.75, ease(t, 0.2, 1)) }, smile: mix(0.25, 0.95, ease(t, 0.4, DONE)), raise: 0.45 * ease(t, 0.3, 1.2) + 0.4 * got, brow: -0.1 },
        near: { x: KEYS.x + 16 + tap(0.25) * 3, y: KEYS.y - 18 - tap(0) * 10, turn: 18 },
        far: { x: KEYS.x - 12 - tap(0.7) * 3, y: KEYS.y - 18 - tap(0.5) * 10, turn: 18 }
      }),
      HIM
    );
    seatedAt(him, () => sideLaptop(pen, 'laptop', { x: 236, y: DESK_Y - 10 }, 1, 1.12));
    // The threads first, so the lights are over them.
    IDEA.forEach(({ at, to }, index) => {
      const root = IDEA[to]?.at ?? at;
      if (index > 0) pen.line(`thread-${index}`, [root, at], { ink: 'pale', size: 1.7, apart: 5.6, until: ease(t, landsAt(index) - 0.05, landsAt(index) + 0.3), shown: t < landsAt(index) - 0.05 ? 0 : 1 });
    });
    IDEA.forEach(({ at }, index) => {
      const left = landsAt(index) - FLIGHT;
      const gone = clamp((t - left) / FLIGHT);
      const key: Point = { x: KEYS.x + (index % 2 === 0 ? 10 : -14), y: KEYS.y - 6 };
      const eased = 1 - (1 - gone) ** 2.2;
      const bent = Math.sin(gone * Math.PI) * (index % 2 === 0 ? 34 : -22);
      const place = between(key, at, eased);
      // When the last one is up, a wave of light goes through all of them.
      const last = swell(t, DONE + index * 0.045, DONE + 0.14 + index * 0.045, DONE + 0.5 + index * 0.045);
      const size = gone === 0 ? 0 : gone < 1 ? mix(3, 5, gone) : 6.4 + 4 * swell(t, landsAt(index), landsAt(index) + 0.08, landsAt(index) + 0.34) + last * 4 + sway(t, 0.5, index * 0.3) * 0.6;
      pen.dot(`idea-${index}`, place.x + bent, place.y, size, index % 3 === 1 ? 'paper' : 'canary');
      pen.specks(`idea-${index}.tail`, 5, (step) => {
        const late = clamp((t - left - 0.035 * (step + 1)) / FLIGHT);
        if (late <= 0 || gone >= 1) return null;
        const spot = between(key, at, 1 - (1 - late) ** 2.2);
        return { x: spot.x + Math.sin(late * Math.PI) * (index % 2 === 0 ? 34 : -22), y: spot.y, size: 2.6 * (1 - step / 6), ink: 'canary' };
      });
    });
    ring(pen, 'got', IDEA[4]?.at ?? KEYS, clamp((t - DONE) / 0.9), 190, 'canary', 54);
  }
};

// ---------- What is she? Her hand and his, about to touch ----------

const asking: Scene = {
  lasts: 4.2,
  told: 2.7,
  best: 2.35,
  heard: [cue(2.08, 'bowl')],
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

export const ALOFT = { thinking, asking };
