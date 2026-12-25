// What they say out there. The wind blows through all of it.

import type { Point } from '../shapes';
import { blink, body, DARK, HER, HIM, ORANGE, PALE, PAPER, RED, SKIN, type Look, type Reach } from './cast';
import { floor, FLOOR } from './desk';
import { footfalls, standing, walking, type Going } from './gait';
import { cue, cues, every } from './heard';
import type { Cloth, Form, Scene } from './pen';
import { bar, between, box, from, herHand } from './props';
import { clock, CRATE, plant } from './things';
import { clamp, ease, hashed, mix, settle, sway, swell, through, thrown } from './time';

// ---------- Nobody agrees. They shout over his head ----------

const LOUD: readonly { readonly id: string; readonly x: number; readonly size: number; readonly side: 1 | -1; readonly look: Look; readonly phase: number }[] = [
  { id: 'one', x: 66, size: 0.86, side: 1, look: { hair: 'bun', hairCloth: PALE, shirt: RED, legs: SKIN, shoes: ORANGE, sleeve: 0.86, skirt: 1 }, phase: 0 },
  { id: 'two', x: 176, size: 0.94, side: 1, look: { hair: 'short', hairCloth: ORANGE, shirt: { lit: 'paper', base: 'canary', shade: 'orange', least: 0.3 }, legs: DARK, shoes: PAPER, sleeve: 0.44 }, phase: 0.37 },
  { id: 'three', x: 486, size: 0.96, side: -1, look: { hair: 'old', hairCloth: DARK, shirt: ORANGE, legs: DARK, shoes: PAPER, sleeve: 0.86 }, phase: 0.18 },
  { id: 'four', x: 598, size: 0.88, side: -1, look: { ...HER, hairCloth: DARK, shirt: PAPER }, phase: 0.62 }
];

const crowd: Scene = {
  lasts: 4,
  told: 2.5,
  best: 1.6,
  heard: [cue(0, 'crowd')],
  draw(pen, t) {
    const gust = 0.6 + 0.4 * sway(t, 0.4);
    pen.light({ at: { x: -0.5, y: -0.8 }, near: 0.6, rest: 0.3 });
    floor(pen, 'floor', FLOOR + 6, 330, 320);
    LOUD.forEach(({ id, x, size, side, look, phase }) => {
      // Each one takes a turn at being the loudest. Up comes the finger, and the whole body goes after it.
      const says = 0.5 + 0.5 * sway(t, 0.86, phase);
      const point = ease(says, 0.35, 0.85);
      const shout = Math.max(0, sway(t, 3.1, phase)) * mix(0.35, 1, point);
      const legs = standing(x + side * point * 7, FLOOR, size, 17, side);
      const reach = (out: number, high: number): Point => ({ x: legs.at.x + side * out * size, y: legs.at.y - high * size });
      const far: Reach = { ...between(reach(46, 62), reach(98, 96), point), bend: { x: 0, y: 1 }, turn: -10 * side };
      // From the hip up to the mouth. The elbow goes from his back to the front by the way, under the arm.
      const calls = ease(1 - says, 0.5, 0.98);
      const near: Reach = { ...between(reach(-34, 8), reach(30, 140), calls), bend: between({ x: -side, y: 0.5 }, { x: side, y: 0.7 }, calls), turn: 0 };
      body(
        pen,
        id,
        {
          ...legs,
          size,
          turn: side * 0.56,
          lean: mix(-5, 13, point),
          head: { turn: side * 0.6, tilt: side * mix(-5, 7, point), nod: mix(-6, 4, point), wind: gust * side },
          face: { eyes: mix(0.7, 1, point), look: { x: side * 0.7, y: 0.1 }, brow: 1, smile: -0.6, mouth: shout },
          near,
          far
        },
        look
      ).all();
    });
    // He is in the middle of it. He looks at one side and the other, and ends up covering his ears.
    const covers = settle(t, 1.75, 2.2, 1.2);
    const size = 0.82;
    const legs = standing(330, FLOOR + 8, size, 13);
    const shrinks = ease(t, 1.7, 2.3) * 8;
    const him = body(
      pen,
      'him',
      {
        ...legs,
        at: { x: 330 + sway(t, 0.43) * 3 * (1 - covers), y: legs.at.y + shrinks },
        size,
        turn: 0.08,
        hunch: 0.4 * covers,
        head: { turn: through(t, [0, 0], [0.35, -0.55], [0.75, -0.55], [1.05, 0.6], [1.5, 0.6], [1.85, 0]), nod: 14 * covers, tilt: sway(t, 6) * 1.4 * covers, wind: gust * 0.8 },
        face: { eyes: mix(1, 0.1, ease(t, 1.95, 2.15)), look: { x: through(t, [0, 0], [0.3, -0.8], [0.75, -0.8], [1, 0.8], [1.5, 0.8], [1.9, 0]), y: -0.2 }, brow: -1, raise: 0.5 * (1 - covers), smile: -0.5 },
        near: { x: 330 - mix(33, 41, covers) * size, y: mix(legs.at.y + 2, legs.at.y + shrinks - 124 * size, covers), bend: { x: -1, y: 0.3 }, turn: 30 * covers },
        far: { x: 330 + mix(33, 41, covers) * size, y: mix(legs.at.y + 2, legs.at.y + shrinks - 124 * size, covers), bend: { x: 1, y: 0.3 }, turn: -30 * covers }
      },
      HIM
    );
    him.legs();
    him.torso();
    him.head();
    him.farArm();
    him.nearArm();
    // What they shout crosses over him, from side to side.
    pen.specks('shouts', 72, (index) => {
      const shot = Math.floor(index / 6);
      const step = index % 6;
      const side = shot % 2 === 0 ? 1 : -1;
      const life = (t * 0.95 + shot * 0.29) % 1;
      const y = 128 + hashed(shot) * 60 - Math.sin(life * Math.PI) * 74;
      const x = 330 + side * mix(-118, 128, life);
      return { x: x - side * step * 7.4, y: y + step * step * 0.4, size: 4.8 * (1 - step / 7) * Math.sin(life * Math.PI) ** 0.5, ink: shot % 3 === 0 ? 'orange' : shot % 3 === 1 ? 'paper' : 'canary' };
    });
  }
};

// ---------- Some say she is smoke. Her hand goes with the wind while he holds it ----------

const vanishing: Scene = {
  lasts: 4.2,
  told: 2.7,
  best: 1.75,
  heard: [cue(0.85, 'stars', { level: 1.3 })],
  draw(pen, t) {
    const size = 1.3;
    const takes = settle(t, 0, 0.55, 0.8);
    const goes = clamp((t - 0.85) / 1.75);
    const looks = ease(t, 2.2, 2.8);
    const legs = standing(206, FLOOR, size, 17);
    const grip: Point = { x: 336 + sway(t, 0.7) * 3 * (1 - goes), y: 214 + sway(t, 0.5) * 3 };
    const closes = ease(t, 1.5, 1.8) * (1 - looks);
    pen.light({ at: { x: 470, y: 90 }, reach: 380, near: 0.6, rest: mix(0.34, 0.26, goes) });
    floor(pen, 'floor', FLOOR + 5, 230, 190);
    const him = body(
      pen,
      'him',
      {
        ...legs,
        at: { x: legs.at.x + mix(0, 9, takes) - looks * 7, y: legs.at.y },
        size,
        turn: 0.52,
        lean: mix(0, 7, ease(t, 0.9, 1.6)) * (1 - looks),
        hunch: 0.2 * looks,
        head: { turn: 0.52, nod: through(t, [0, 0], [0.8, -4], [1.9, -9], [2.7, 15]), tilt: through(t, [0, 0], [0.7, 6], [1.5, 0]), wind: ease(t, 0.8, 1.3) * (0.7 + 0.3 * sway(t, 1.3)) * -1 },
        face: { eyes: blink(t, 3), look: { x: 0.7, y: through(t, [0, 0], [1.9, -0.5], [2.6, 0.8]) }, smile: through(t, [0, 0.3], [0.6, 0.8], [1.1, 0.6], [1.7, -0.4], [2.6, -0.6]), raise: through(t, [0, 0], [1, 0], [1.4, 0.9], [2.6, 0.5]), brow: mix(0, -0.9, ease(t, 1.1, 1.8)) },
        near: { x: legs.at.x - 34, y: legs.at.y + 6 },
        far: { x: mix(grip.x - 34, 316, looks) - closes * 5, y: mix(grip.y + 14, 226, looks), bend: { x: 0.2, y: 1 }, turn: mix(-6, -34, looks) }
      },
      HIM
    );
    him.legs();
    him.torso();
    him.head();
    herHand(
      pen,
      'her',
      {
        at: { x: mix(560, grip.x + 66, takes), y: mix(60, grip.y - 26, takes) },
        turn: 156,
        size: 1.3,
        curl: mix(0.1, 0.5, ease(t, 0.3, 0.6)),
        thumb: mix(0.9, 0.4, ease(t, 0.3, 0.6)),
        flip: true,
        spread: 0.6,
        arm: [{ x: 720, y: -30 }]
      },
      t,
      { blown: goes, wind: { x: 330, y: -150 }, loose: 1.5 + goes * 5 }
    );
    him.farArm();
    him.nearArm();
    // The wind itself, in threads.
    pen.specks('wind', 60, (index) => {
      const thread = Math.floor(index / 12);
      const life = (t * 0.62 + thread * 0.21) % 1;
      const along = life * 1.5 - (index % 12) * 0.021;
      if (along <= 0 || along >= 1) return null;
      return { x: mix(-30, 700, along), y: 70 + thread * 66 + Math.sin(along * 7 + thread * 2) * 13, size: 2 * Math.sin(along * Math.PI) * ease(t, 0.5, 1.1) * (1 - (index % 12) / 14), ink: 'pale' };
    });
  }
};

// ---------- Others, that there will be no work. He goes, and the lamp on his desk goes out ----------

/** He walks, stops to look back, and goes on. */
const LEAVES: Going = { size: 1.16, gone: (t) => through(t, [0, 0], [1.85, 172], [2.15, 180], [3.05, 180], [4.6, 262]) };
/** The lamp he leaves behind comes back for a moment. */
const LAMP = { out: 1.42, back: 1.5, gone: 1.58 } as const;

const dismissed: Scene = {
  lasts: 4.6,
  told: 2.9,
  best: 2.5,
  heard: [...cues(footfalls('walk', LEAVES, 4.6), 'step'), cue(LAMP.out, 'lamp', { take: 1 }), cue(LAMP.gone, 'lamp', { take: 0 })],
  draw(pen, t) {
    const { size } = LEAVES;
    const start = 392;
    const gone = LEAVES.gone(t);
    const x = start - gone;
    const walk = walking(x, gone, FLOOR, size, -1);
    const stops = ease(t, 1.8, 2.15) * (1 - ease(t, 3, 3.4));
    const isOn = t < LAMP.out || (t > LAMP.back && t < LAMP.gone);
    const lit = isOn ? 1 : 0;
    const lamp: Point = { x: 560, y: 196 };
    pen.light(isOn ? { at: { x: lamp.x - 14, y: lamp.y + 10 }, reach: 250, near: 0.5, rest: 0.26, ink: 'canary', dim: 'pale' } : { at: { x: -0.3, y: -0.9 }, near: 0.4, rest: 0.2, dim: 'pale' });
    floor(pen, 'floor', FLOOR + 6, 330, 320);
    bar(pen, 'desk.leg-a', { x: 474, y: 312 }, { x: 466, y: FLOOR }, 6, ORANGE);
    bar(pen, 'desk.leg-b', { x: 630, y: 312 }, { x: 638, y: FLOOR }, 6, ORANGE);
    pen.ribbon('desk', [{ x: 446, y: 306 }, { x: 660, y: 306 }], 9, ORANGE, {}, { pieces: 6 });
    pen.ribbon('lamp.foot', [{ x: 596, y: 294 }, { x: 640, y: 294 }], 5, PALE, {}, { pieces: 3 });
    pen.ribbon('lamp.arm', [{ x: 618, y: 292 }, { x: 634, y: 236 }, { x: 582, y: 184 }], 4, PALE, {}, { joint: 0.2, pieces: 10 });
    pen.ribbon('lamp.shade', [{ x: 584, y: 178 }, { x: 552, y: 210 }], (along) => mix(9, 27, along), isOn ? { lit: 'paper', base: 'canary', shade: 'canary', flat: 0.9 } : PALE, {}, { cut: true, pieces: 4 });
    pen.specks('lamp.light', 120, (index) => {
      const along = hashed(index);
      const aside = (hashed(index + 0.5) - 0.5) * 2;
      return { x: 550 - along * 44 + aside * (22 + along * 58), y: 214 + along * 78, size: 1.7 * lit * (1 - along * 0.4), ink: 'canary' };
    });
    const step = walk.swing;
    const boxAt: Point = { x: x - 45 * size, y: walk.at.y - 26 * size + Math.abs(step) * 1.5 };
    const him = body(
      pen,
      'him',
      {
        ...walk,
        size,
        turn: -0.62,
        lean: mix(7, 1, stops),
        hunch: mix(0.42, 0.24, stops),
        head: { turn: mix(-0.66, 0.5, ease(t, 1.95, 2.35) * (1 - ease(t, 2.95, 3.3))), nod: mix(20, 6, stops), tilt: step * 1.5 },
        face: { eyes: Math.min(blink(t, 5), 0.86), look: { x: mix(-0.4, 0.6, stops), y: mix(0.7, 0, stops) }, brow: -0.9, smile: -0.6 },
        near: { x: boxAt.x + 22 * size, y: boxAt.y + 30 * size, bend: { x: 1, y: 0.6 }, turn: 16 },
        far: { x: boxAt.x - 14 * size, y: boxAt.y + 31 * size, bend: { x: 1, y: 0.6 }, turn: 16 }
      },
      HIM
    );
    him.farArm();
    him.farLeg();
    him.nearLeg();
    him.torso();
    him.head();
    plant(pen, 'plant', { x: boxAt.x - 20 * size, y: boxAt.y - 32 * size }, 0.78, step * 0.35 + 0.3 * (1 - stops));
    pen.ribbon('frame', [{ x: boxAt.x + 14 * size, y: boxAt.y - 20 * size }, { x: boxAt.x + 20 * size, y: boxAt.y - 52 * size }], 12, PAPER, {}, { cut: true, pieces: 3 });
    pen.form('box', CRATE, { ...boxAt, size: 0.98 * size, turn: step * 1.6 });
    him.nearArm();
  }
};

// ---------- And others, that it is no fun any more ----------

const BLOWS = 0.62;
const PANEL: Cloth = { lit: 'orange', base: 'orange', shade: 'red', gain: 0.7, least: 0.24 };

const stamping: Scene = {
  lasts: 4.4,
  told: 2.4,
  best: 1.55,
  heard: cues(every(BLOWS, BLOWS * 0.55, 4.4), 'stamp'),
  draw(pen, t) {
    const round = t / BLOWS;
    const done = Math.floor(round + 0.45);
    const beat = round + 0.45 - done;
    // Up slowly, down at once.
    const high = beat < 0.16 ? 0 : Math.sin(clamp((beat - 0.16) / 0.68) * Math.PI * 0.5) ** 1.5 * (1 - clamp((beat - 0.86) / 0.14) ** 2);
    const hit = Math.exp(-beat * 9);
    pen.view({ at: { x: 330, y: 220 + hit * 2.6 } });
    pen.light({ at: { x: -0.4, y: -0.85 }, near: 0.65, rest: 0.28, dim: 'pale' });
    clock(pen, 'clock', { x: 128, y: 92 }, 1.18, 9 + t * 1.6);
    const lean = 8;
    const him = body(
      pen,
      'him',
      {
        at: { x: 330, y: 332 },
        size: 1.24,
        turn: 0.16,
        lean,
        hunch: 0.5,
        head: { turn: 0.06, tilt: 15 + sway(t, 0.17) * 2, nod: 9 + hit * 3 },
        face: { eyes: [0.42 + 0.1 * sway(t, 0.3), 0.36], look: { x: -0.4, y: 0.7 }, brow: -0.15, raise: -0.3, smile: -0.4 },
        near: { x: 224, y: mix(276, 214, high), bend: { x: -1, y: 0.2 }, turn: 48 },
        far: { x: 398, y: 196 + hit * 2, bend: { x: 1, y: 0.6 }, turn: -34 },
        nearFoot: { x: 292, y: FLOOR - 9, bend: { x: -1, y: 0 } },
        farFoot: { x: 368, y: FLOOR - 9, bend: { x: 1, y: 0 } }
      },
      HIM
    );
    him.legs();
    him.torso();
    him.head();
    him.farArm();
    pen.ribbon('desk.front', [{ x: 100, y: 358 }, { x: 560, y: 358 }], 27, PANEL, {}, { cut: true, pieces: 6, fine: 0.45 });
    pen.ribbon('desk', [{ x: 60, y: 318 }, { x: 600, y: 318 }], 13, ORANGE, {}, { pieces: 10 });
    bar(pen, 'desk.leg-a', { x: 92, y: 330 }, { x: 84, y: FLOOR + 4 }, 8, ORANGE);
    bar(pen, 'desk.leg-b', { x: 568, y: 330 }, { x: 576, y: FLOOR + 4 }, 8, ORANGE);
    // The pile: one more sheet with every blow. It is taller than what is left of the day.
    const sheets = 15;
    for (let index = 0; index < sheets; index += 1) {
      const lands = clamp(done - 1 + (beat > 0.3 ? 1 : 0) + 6 - index);
      const comes = index >= 6 ? clamp((t - (index - 5 + 0.3 - 0.45) * BLOWS) / 0.3) : 1;
      const y = 300 - index * 8.6 - hit * (index % 3) * 0.7;
      const aside = (hashed(index) - 0.5) * 13;
      pen.ribbon(
        `pile-${index}`,
        [{ x: mix(236, 474 + aside, ease(comes, 0, 1)), y: mix(296, y, ease(comes, 0, 1)) - Math.sin(comes * Math.PI) * 46 }, { x: mix(330, 568 + aside, ease(comes, 0, 1)), y: mix(296, y + (hashed(index + 0.4) - 0.5) * 3, ease(comes, 0, 1)) - Math.sin(comes * Math.PI) * 46 }],
        3.5,
        index % 2 === 0 ? PAPER : PALE,
        { shown: lands > 0 || comes > 0 ? 1 : 0 },
        { cut: true, pieces: 3 }
      );
    }
    pen.ribbon('sheet', [{ x: 172, y: 299 }, { x: 278, y: 299 }], 4.4, PAPER, {}, { cut: true, pieces: 3 });
    const stamp: Point = { x: 216, y: mix(281, 219, high) };
    pen.ribbon('stamp.foot', [{ x: stamp.x - 22, y: stamp.y + 8 }, { x: stamp.x + 22, y: stamp.y + 8 }], 7, RED, {}, { cut: true, pieces: 3 });
    pen.ribbon('stamp.handle', [{ x: stamp.x, y: stamp.y + 4 }, { x: stamp.x, y: stamp.y - 24 }], (along) => mix(6, 10, along), ORANGE, {}, { pieces: 4 });
    him.nearArm();
    pen.specks('blow', 14, (index) => {
      const life = clamp(beat / 0.42);
      if (life >= 1 || beat < 0.01) return null;
      const side = index % 2 === 0 ? 1 : -1;
      const out = thrown(life, 0, 1);
      return { x: 216 + side * (28 + out * (18 + index * 2)), y: 294 - out * (index % 7) * 5, size: 2.6 * (1 - life), ink: 'paper' };
    });
  }
};

// ---------- Which ones are right? He weighs them ----------

const TALK_BUBBLE: Form = {
  box: { left: -34, top: -28, width: 68, height: 62 },
  pieces: [{ d: `${box(-32, -26, 64, 42, 14)} M-10 12 L-16 32 L8 14Z`, cloth: { lit: 'paper', base: 'paper', shade: 'pale', flat: 0.7 }, round: 0 }]
};

const weighing: Scene = {
  lasts: 4,
  told: 2.5,
  best: 0.95,
  heard: [cue(0.4, 'scale', { take: 1 }), cue(1.5, 'scale', { take: 0 }), cue(2.55, 'scale', { take: 2 }), cue(2.95, 'scale', { take: 1, level: 0.6 })],
  draw(pen, t) {
    const size = 1.24;
    // First one side is heavier, then the other, and in the end neither.
    const tips = through(t, [0, 0], [0.4, -1], [0.85, -0.9], [1.5, 1], [2, 0.92], [2.55, -0.5], [2.95, 0.28], [3.35, 0]);
    const late = through(t - 0.13, [0, 0], [0.4, -1], [0.85, -0.9], [1.5, 1], [2, 0.92], [2.55, -0.5], [2.95, 0.28], [3.35, 0]);
    const shrug = settle(t, 3, 3.4, 1.4);
    const legs = standing(330, FLOOR, size, 19);
    const angle = tips * 13;
    const palm = (side: 1 | -1): Point => {
      const arm = from({ x: legs.at.x + tips * 6, y: legs.at.y - 78 * size }, side < 0 ? 180 + angle : angle, 112 * size);
      return { x: arm.x, y: arm.y - shrug * 6 };
    };
    pen.light({ at: { x: 0, y: -0.9 }, near: 0.66, rest: 0.3 });
    floor(pen, 'floor', FLOOR + 5, 330, 200);
    const him = body(
      pen,
      'him',
      {
        ...legs,
        at: { x: legs.at.x + tips * 11, y: legs.at.y + Math.abs(tips) * 4 },
        size,
        turn: 0.06,
        lean: tips * 5,
        head: { turn: tips * 0.42, tilt: tips * 5, nod: Math.abs(tips) * 7 - shrug * 5 },
        face: { eyes: blink(t, 6), look: { x: tips * 0.9, y: Math.abs(tips) * 0.5 }, brow: -0.6, raise: 0.4 + shrug * 0.5, smile: -0.3 },
        near: { ...palm(-1), bend: { x: 0, y: 1 }, turn: 0 },
        far: { ...palm(1), bend: { x: 0, y: 1 }, turn: 0 }
      },
      HIM
    );
    him.legs();
    him.torso();
    him.head();
    him.farArm();
    him.nearArm();
    for (const side of [-1, 1] as const) {
      const name = side < 0 ? 'left' : 'right';
      const hangs = palm(side);
      const lag = (tips - late) * 26;
      const pan: Point = { x: hangs.x + lag + sway(t, 0.5, side * 0.2) * 3, y: hangs.y + 98 };
      for (const edge of [-1, 1]) pen.line(`${name}.string-${edge}`, [{ x: hangs.x, y: hangs.y + 8 }, { x: pan.x + edge * 44, y: pan.y }], { ink: 'canary', size: 1.7, apart: 5 });
      const rest = [-1, 0, 1].map((one) => ({ x: pan.x + one * 24, y: pan.y - 19 - (one === 0 ? 24 : 0) + Math.max(0, sway(t, 1.7, one * 0.3 + side)) * -3 }));
      rest.forEach((place, index) => pen.form(`${name}.says-${index}`, TALK_BUBBLE, { ...place, size: 0.74, flip: side < 0, turn: lag * 0.2 + sway(t, 1.1, index * 0.3) * 4 }));
      pen.ribbon(`${name}.pan`, [{ x: pan.x - 48, y: pan.y }, { x: pan.x, y: pan.y + 17 }, { x: pan.x + 48, y: pan.y }], 6, ORANGE, {}, { pieces: 10 });
    }
  }
};

// ---------- And others have never had this much fun: she rides what comes at everybody ----------

const RIDER: Look = { hair: 'long', hairCloth: ORANGE, shirt: { lit: 'paper', base: 'canary', shade: 'orange', least: 0.3 }, legs: DARK, shoes: PAPER, sleeve: 0.42 };

const riding: Scene = {
  lasts: 5,
  told: 2.6,
  best: 1.5,
  heard: [cue(0, 'wave'), cue(1.9, 'splash')],
  draw(pen, t) {
    const water = (x: number): number => 350 + Math.sin(x / 112 - t * 2.3) * 28 + Math.sin(x / 47 - t * 3.6) * 6;
    const x = through(t, [0, 236], [1.1, 350], [2.4, 318], [3.6, 356], [5, 330]);
    const slope = Math.atan2(water(x + 40) - water(x - 40), 80);
    // Off the top of the best one, once.
    const jump = Math.sin(clamp((t - 1.1) / 0.8) * Math.PI) * 40;
    const on = (along: number, high: number): Point => ({ x: x + Math.cos(slope) * along + Math.sin(slope) * high, y: water(x) - 9 - jump + Math.sin(slope) * along - Math.cos(slope) * high });
    pen.light({ at: { x: -0.4, y: -0.85 }, near: 0.66, rest: 0.34 });
    pen.specks('water', 560, (index) => {
      const row = index % 7;
      const along = (((Math.floor(index / 7) * 9.6 - t * (178 - row * 13)) % 768) + 768) % 768 - 54;
      return { x: along, y: water(along) + 4 + row * (13 + row * 1.4), size: mix(3.7, 1.4, row / 6) * clamp((along + 54) / 110) * clamp((714 - along) / 130), ink: row === 0 ? 'paper' : row % 2 === 0 ? 'canary' : 'pale' };
    });
    const size = 1.04;
    const hips = on(-4, 74 + jump * 0.08);
    const swings = sway(t, 0.7);
    const cheers = swell(t, 1.05, 1.45, 2.3);
    const her = body(
      pen,
      'her',
      {
        at: hips,
        size,
        turn: 0.44,
        lean: 11 + (slope * 180) / Math.PI * 0.4 - cheers * 12,
        head: { turn: 0.46, nod: -4 - cheers * 9, tilt: swings * 5, wind: 0.9 },
        face: { eyes: mix(blink(t, 2), 0.06, ease(cheers, 0.4, 0.8)), look: { x: 0.7, y: 0.1 }, raise: 0.7, smile: 1, mouth: 0.8 * cheers },
        near: { x: hips.x - 74, y: mix(hips.y - 74 + swings * 13, hips.y - 142, cheers), bend: { x: -0.2, y: 1 } },
        far: { x: hips.x + 92, y: mix(hips.y - 84 - swings * 13, hips.y - 150, cheers), bend: { x: 0.2, y: 1 } },
        nearFoot: { ...on(-42, 20), bend: { x: -0.5, y: -1 } },
        farFoot: { ...on(40, 20), bend: { x: 1, y: -0.5 } }
      },
      RIDER
    );
    her.all();
    pen.ribbon('board', [on(-86, 6), on(0, 2), on(88, 10)], 7.4, { lit: 'paper', base: 'paper', shade: 'pale', least: 0.3 }, {}, { pieces: 8 });
    pen.specks('spray', 90, (index) => {
      const life = (t * 1.5 + hashed(index)) % 1;
      const start = on(-84, 0);
      return { x: start.x - life * (50 + hashed(index + 0.3) * 120), y: Math.min(start.y - Math.sin(life * Math.PI) * (20 + hashed(index + 0.6) * 74) + life * 26, water(start.x) + 40), size: 3.2 * (1 - life), ink: index % 3 === 0 ? 'canary' : 'paper' };
    });
  }
};

export const STORM = { crowd, vanishing, dismissed, stamping, riding, weighing };
