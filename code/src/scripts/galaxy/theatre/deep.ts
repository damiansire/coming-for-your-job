// Up close, every light is something somebody wrote. One of them is his, and nobody asked him.

import type { Ink } from '../print';
import type { Point } from '../shapes';
import { blink, body, breath, HIM, type Face, type Look } from './cast';
import { floor, FLOOR } from './desk';
import { standing } from './gait';
import { cue } from './heard';
import type { Scene } from './pen';
import { herHand, STARLIGHT } from './props';
import { ring, SHEET_OF_PAPER } from './things';
import { clamp, ease, hashed, mix, settle, sway, through } from './time';

// ---------- What he wrote goes away word by word, to her ----------

const ROWS = 8;
const WORDS_IN_A_ROW = 4;
const WORDS = ROWS * WORDS_IN_A_ROW;
const DOTS = 5;

const opened: Scene = {
  lasts: 4.4,
  told: 3,
  best: 1.75,
  heard: [cue(0.45, 'page', { take: 3 }), cue(0.85, 'page', { take: 2 }), cue(1.6, 'page', { take: 0 })],
  draw(pen, t) {
    const size = 1.26;
    const wakes = ease(t, 0.42, 0.62);
    const reaches = (from: number): number => ease(t, from, from + 0.26) * (1 - ease(t, from + 0.42, from + 0.68));
    const first = reaches(0.75);
    const second = reaches(1.4);
    const gives = settle(t, 2.35, 2.9, 1);
    const out = Math.max(first, second);
    pen.light({ at: { x: 520, y: 60 }, reach: 420, near: 0.6, rest: 0.3, ink: 'paper' });
    floor(pen, 'floor', FLOOR + 5, 250, 190);
    const legs = standing(214, FLOOR, size, 17);
    const page: Point = { x: 312 + out * 6, y: mix(214, 252, gives) + sway(t, 0.3) * 2 };
    const palm: Point = { x: 548, y: 92 };
    const lean = mix(4, 0, gives) + out * 17;
    const him = body(
      pen,
      'him',
      {
        ...legs,
        at: { x: legs.at.x + out * 13, y: legs.at.y + out * 3 },
        size,
        turn: 0.5,
        lean,
        hunch: mix(0.12, 0.34, gives) + breath(t) * 0.06,
        head: { turn: 0.52, nod: through(t, [0, 12], [0.45, 10], [0.7, -10], [2.3, -14], [2.75, 20], [3.3, 20], [3.7, -10]), tilt: through(t, [0, 0], [2.4, 0], [3.7, -6]) },
        face: {
          eyes: Math.min(blink(t, 2), mix(0.8, 1, wakes)),
          look: { x: 0.7, y: through(t, [0, 0.7], [0.45, 0.6], [0.7, -0.6], [2.3, -0.7], [2.75, 0.8], [3.3, 0.8], [3.7, -0.7]) },
          raise: wakes * (1 - gives * 0.4),
          brow: mix(0, -1, ease(t, 0.5, 1.2)),
          smile: mix(0.55, -0.85, ease(t, 0.5, 1.2)),
          mouth: 0.42 * Math.max(first, second)
        },
        near: { x: page.x - 34, y: page.y + 34, bend: { x: -0.2, y: 1 }, turn: -30 },
        far: {
          x: mix(mix(page.x + 26, second > first ? 420 : 440, out), page.x + 30, gives),
          y: mix(mix(page.y + 40, second > first ? 66 : 108, out), page.y + 44, gives),
          bend: { x: 0.2, y: 1 },
          turn: -18 * out
        }
      },
      HIM
    );
    him.legs();
    him.torso();
    him.head();
    pen.form('page', SHEET_OF_PAPER, { ...page, turn: 7 + out * 5 + sway(t, 0.8) * 1.5 * wakes, size: 0.96 });
    // The words, still in their rows or on the way to her hand.
    const tilt = ((7 + out * 5) * Math.PI) / 180;
    pen.specks('words', WORDS * DOTS, (index) => {
      const one = Math.floor(index / DOTS);
      const letter = index % DOTS;
      const row = Math.floor(one / WORDS_IN_A_ROW);
      const column = one % WORDS_IN_A_ROW;
      const own = { x: -40 + column * 21.5 + letter * 4, y: -49 + row * 14 };
      const here: Point = { x: page.x + own.x * Math.cos(tilt) - own.y * Math.sin(tilt), y: page.y + own.x * Math.sin(tilt) + own.y * Math.cos(tilt) };
      const leaves = 0.42 + one * 0.056 + hashed(one) * 0.12;
      const gone = clamp((t - leaves - letter * 0.022) / 1.05);
      const ink: Ink = gone === 0 ? 'over' : one % 3 === 0 ? 'paper' : 'canary';
      if (gone === 0) return { ...here, size: 1.9, ink };
      if (gone === 1) return null;
      const eased = gone ** 1.5;
      const over = Math.sin(gone * Math.PI);
      return {
        x: mix(here.x, palm.x, eased) + over * (hashed(one + 0.4) - 0.7) * 60,
        y: mix(here.y, palm.y, eased) - over * (26 + hashed(one + 0.7) * 52),
        size: mix(4.2, 2, gone),
        ink
      };
    });
    him.farArm();
    him.nearArm();
    const takes = ease(t, 0.15, 0.7);
    herHand(
      pen,
      'her',
      { at: { x: mix(700, 610, takes), y: mix(-30, 40, takes) + sway(t, 0.3) * 3 }, turn: 142, size: 1.34, curl: mix(0.05, 0.62, ease(t, 2.1, 2.9)) + 0.04 * sway(t, 0.8), thumb: 0.8, spread: 1, arm: [{ x: 780, y: -110 }] },
      t
    );
  }
};

// ---------- When he talks to her, whoever answers has his face ----------

/** Him, made of what she is made of. */
const REFLECTED: Look = { ...HIM, hairCloth: { lit: 'paper', base: 'pale', shade: 'pale', flat: 0.34 }, shirt: STARLIGHT, legs: { ...STARLIGHT, flat: 0.4 }, shoes: STARLIGHT, beard: false, skin: { lit: 'paper', base: 'paper', shade: 'canary', flat: 0.7, flecks: { ink: 'canary', share: 0.24, size: 0.5 } } };

const talking: Scene = {
  lasts: 4.4,
  told: 2.2,
  best: 2.1,
  heard: [cue(0.98, 'pane')],
  draw(pen, t) {
    const glass = 330;
    const contact: Point = { x: glass, y: 196 };
    /** What he does. She does the same, a moment later. */
    const pose = (at: number, side: 1 | -1): { readonly raised: number; readonly tilt: number; readonly face: Face; readonly close: number; readonly nod: number; readonly side: 1 | -1 } => ({
      side,
      raised: settle(at, 0.3, 0.95, 0.8),
      tilt: through(at, [0, 0], [1.35, 0], [1.75, 12], [2.5, 12], [2.95, -9], [3.6, -9], [4.1, 0]),
      close: ease(at, 1.2, 2.2),
      nod: through(at, [0, 2], [1.2, 2], [2.4, -3], [3.2, 3]),
      face: { eyes: blink(at, 1), look: { x: side * 0.8, y: 0 }, raise: through(at, [0, 0.1], [1.35, 0.1], [1.8, 0.9], [2.6, 0.4], [3, 0.8]), brow: through(at, [0, 0], [2.4, 0], [3, -0.7]), smile: through(at, [0, 0.1], [1.7, 0.1], [2.2, 0.35], [2.8, 0.35], [3.2, -0.1]) }
    });
    const size = 1.3;
    const figure = (id: string, at: number, side: 1 | -1, look: Look, loose: number): ReturnType<typeof body> => {
      const { raised, tilt, face, close, nod } = pose(at, side);
      const x = glass - side * mix(136, 116, close);
      const legs = standing(x, FLOOR, size, 16, side);
      return body(
        pen,
        id,
        {
          ...legs,
          at: { x: x + side * close * 5, y: legs.at.y + sway(at, 0.27) * 1.4 },
          size,
          turn: side * 0.66,
          lean: 3 + close * 4,
          head: { turn: side * 0.7, tilt: side * tilt, nod },
          face,
          near: { x: x - side * 36, y: legs.at.y + 4 },
          far: { x: mix(x + side * 30, contact.x - side * 21, raised), y: mix(legs.at.y + 6, contact.y + 8, raised), bend: { x: 0, y: 1 }, turn: -side * 58 * raised * side }
        },
        look,
        { loose }
      );
    };
    pen.light({ at: contact, reach: mix(120, 330, ease(t, 0.8, 1.3)), near: 0.6, rest: 0.34, ink: 'paper' });
    floor(pen, 'floor', FLOOR + 5, 330, 270);
    const late = 0.17;
    figure('her', t - late, -1, REFLECTED, mix(7, 1.3, ease(t, 0, 1.1))).all();
    figure('him', t, 1, HIM, 0).all();
    // What there is between them. It only shows where they touch it.
    pen.specks('glass', 90, (index) => {
      const y = 6 + (index / 90) * 410;
      const away = Math.abs(y - contact.y) / 200;
      return { x: glass + sway(t, 0.4, index * 0.13) * 1.6, y, size: Math.max(0.5, 2 * (1 - away)), ink: index % 4 === 0 ? 'canary' : 'paper' };
    });
    ring(pen, 'touch-a', contact, clamp((t - 0.98) / 1), 150, 'paper', 48);
    ring(pen, 'touch-b', contact, clamp((t - 1.25) / 1.1), 220, 'canary', 48);
  }
};

export const DEEP = { opened, talking };
