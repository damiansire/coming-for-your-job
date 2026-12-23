// The first thing he asks her, awake in the middle of the night, and what he came to ask.

import type { Point } from '../shapes';
import { blink, body, breath, HIM, ORANGE, PAPER, STANDING } from './cast';
import { codeUp, DESK_Y, floor, FLOOR, KEYS, office, seatedAt, sitting } from './desk';
import type { Cloth, Scene } from './pen';
import { herHand, LAPTOP, sideLaptop } from './props';
import { clamp, ease, mix, settle, sway, swell, through, thrown } from './time';

// ---------- Is she awake? In bed, with the phone for a lamp ----------

const SHEET: Cloth = { lit: 'paper', base: 'pale', shade: 'pale', least: 0.22 };
const BLANKET: Cloth = { lit: 'paper', base: 'paper', shade: 'pale', least: 0.24 };

const sleeping: Scene = {
  lasts: 4.4,
  told: 2.3,
  best: 1.75,
  draw(pen, t) {
    pen.view({ at: { x: mix(322, 312, ease(t, 0, 3)), y: 218 }, zoom: mix(1.08, 1.15, ease(t, 0, 4.4)) });
    const chest = breath(t, 0.3);
    // The phone goes up from the bed and lights up in his face. What he writes leaves as one more star.
    const up = settle(t, 0.1, 0.66, 1.1);
    const on = ease(t, 0.58, 0.8) * (1 - 0.3 * swell(t, 0.86, 0.92, 1));
    const sent = clamp((t - 1.5) / 1.5);
    const phone: Point = { x: mix(300, 226, up), y: mix(270, 172, up) + sway(t, 0.21) * 1.6 + swell(t, 1.42, 1.52, 1.8) * 5 };
    pen.light({ at: phone, reach: mix(70, 170, on), near: 0.5, rest: mix(0.24, 0.17, on), ink: 'paper', dim: 'pale' });
    pen.ribbon('bed.head', [{ x: 78, y: 190 }, { x: 74, y: 300 }, { x: 74, y: 404 }], 10, ORANGE, {}, { pieces: 6 });
    pen.ribbon('bed.foot', [{ x: 566, y: 282 }, { x: 570, y: 340 }, { x: 570, y: 404 }], 9, ORANGE, {}, { pieces: 6 });
    pen.ribbon('bed.mattress', [{ x: 92, y: 346 }, { x: 552, y: 346 }], 28, SHEET, {}, { pieces: 10 });
    pen.ribbon('bed.pillow', [{ x: 104, y: 306 }, { x: 150, y: 301 }, { x: 204, y: 309 }], (along) => 17 + 7 * Math.sin(along * Math.PI), PAPER, {}, { pieces: 8 });
    const thumb = t > 0.85 && t < 1.42 ? Math.max(0, sway(t, 6)) : 0;
    const him = body(
      pen,
      'him',
      {
        at: { x: 296, y: 312 },
        size: 1.16,
        turn: 0.82,
        lean: -87,
        head: { turn: 0.86, tilt: -38, nod: mix(-4, 8, up) - 10 * ease(sent, 0.15, 0.6) },
        face: { eyes: blink(t, 3), look: { x: 0.2, y: mix(-0.1, -0.7, ease(sent, 0.05, 0.4)) }, raise: 0.8 * ease(sent, 0, 0.3), brow: -0.4, smile: -0.05 },
        near: { x: phone.x + 8, y: phone.y + 17 + thumb * 2.4, bend: { x: 1, y: 0.2 } },
        far: { x: phone.x - 4, y: phone.y + 19, bend: { x: -1, y: 0.2 } },
        nearFoot: { x: 474, y: 318, bend: { x: 0, y: -1 } },
        farFoot: { x: 486, y: 316, bend: { x: 0, y: -1 } }
      },
      HIM
    );
    him.torso();
    him.farArm();
    him.head();
    // The blanket goes up and down with him.
    pen.ribbon(
      'bed.blanket',
      [{ x: 252, y: 306 - chest * 2.4 }, { x: 316, y: 300 - chest * 2 }, { x: 392, y: 280 - chest }, { x: 462, y: 302 }, { x: 512, y: 304 }, { x: 546, y: 322 }],
      (along) => through(along, [0, 26 + chest * 1.6], [0.27, 32 + chest], [0.48, 42], [0.72, 31], [0.88, 34], [1, 20]),
      BLANKET,
      {},
      { pieces: 20 }
    );
    pen.ribbon('bed.fold', [{ x: 246, y: 282 - chest * 3 }, { x: 254, y: 306 - chest * 2 }, { x: 262, y: 334 }], 9, PAPER, {}, { pieces: 6 });
    pen.ribbon('phone', [flat(phone, 17), flat(phone, -17)], 4.6, { lit: 'paper', base: 'paper', shade: 'paper', flat: mix(0.25, 1, on) }, {}, { pieces: 3, fine: 1.6 });
    him.nearArm();
    // What it lights on the way to his face.
    pen.specks('phone.light', 40, (index) => {
      const roll = (index * 0.618) % 1;
      const far = ((index * 0.37) % 1) * 0.9 + 0.1;
      return { x: phone.x - 10 + (roll - 0.5) * 78 * far + sway(t, 0.3, roll) * 2, y: phone.y + 12 + far * 66, size: 1.25 * on * (1 - far * 0.6), ink: 'canary' };
    });
    // The message goes up, and out of the window there would be.
    const flight = (share: number): Point => ({ x: phone.x + 4 + Math.sin(share * 3.4) * 58 + share * 96, y: phone.y - 12 - share * 250 });
    pen.specks('message', 26, (index) => {
      const late = index * 0.016;
      const share = ease(sent, 0, 1) - late;
      if (sent === 0 || share <= 0) return null;
      const place = flight(share);
      return { ...place, size: index === 0 ? 7.5 : 3.4 * (1 - index / 26), ink: index === 0 ? 'paper' : 'canary' };
    });
  }
};
const flat = ({ x, y }: Point, along: number): Point => ({ x: x + along, y: y - along * 0.12 });

// ---------- Is she coming for his job? She has the laptop by one side and he has it by the other ----------

const tugging: Scene = {
  lasts: 4.6,
  told: 2.3,
  best: 1.7,
  draw(pen, t) {
    // She takes hold of it, pulls once and nearly gets it. He digs his heels in, and from there nobody wins.
    const grab = ease(t, 0.05, 0.5);
    const yank = swell(t, 0.6, 0.82, 1.35);
    const fight = ease(t, 1.2, 1.6);
    const pull = sway(t - 1.35, 0.62) * fight;
    const strain = sway(t, 7.3) * 0.7 * fight;
    const lap: Point = { x: mix(404, 330, ease(t, 0.5, 0.9)) - yank * 44 - pull * 15, y: mix(262, 238, ease(t, 0.5, 0.95)) + yank * 8 + pull * 3 };
    const tilt = mix(0, -7, ease(t, 0.55, 0.9)) - yank * 9 - pull * 4 + strain * 0.5;
    pen.light({ at: { x: 60, y: 60 }, reach: 620, near: 0.55, rest: 0.26 });
    floor(pen, 'floor', FLOOR + 4, 400, 260);
    const slide = yank * 26 + ease(t, 0.7, 1.5) * 10;
    const hips: Point = { x: 470 - yank * 30 + (1 - fight) * -16 - pull * 9, y: FLOOR - STANDING * 1.3 * mix(0.97, 0.86, fight) + yank * 5 };
    const lean = mix(4, -21, fight) + yank * 26 + pull * 5;
    const grip = (aside: number): Point => ({ x: lap.x + aside * Math.cos((tilt * Math.PI) / 180), y: lap.y + 6 + aside * Math.sin((tilt * Math.PI) / 180) });
    const him = body(
      pen,
      'him',
      {
        at: hips,
        size: 1.3,
        turn: -0.52,
        lean,
        hunch: 0.25 * fight,
        head: { turn: mix(-0.42, -0.56, grab), tilt: -strain * 0.6 + pull * 2, nod: mix(10, 2, fight) },
        face: { eyes: Math.min(blink(t, 5), mix(1, 0.74, fight * (1 - yank))), look: { x: -0.6, y: 0.2 - 0.5 * grab }, brow: mix(-0.5, 0.75, fight), smile: mix(0, -0.8, grab), raise: yank },
        near: { ...grip(66), bend: { x: 0.3, y: 1 } },
        far: { ...grip(40), bend: { x: -0.2, y: 1 } },
        nearFoot: { x: 478 - slide, y: FLOOR - 13, bend: { x: -1, y: -0.4 } },
        farFoot: { x: 402 - slide, y: FLOOR - 13, turn: -12 * fight, bend: { x: -1, y: -0.4 } }
      },
      HIM
    );
    him.farLeg();
    him.farArm();
    him.nearLeg();
    him.torso();
    him.head();
    pen.form('laptop', LAPTOP, { x: lap.x, y: lap.y + 24, turn: tilt, size: 1.16 });
    herHand(
      pen,
      'her',
      {
        at: { x: mix(40, lap.x - 164, grab), y: mix(-30, lap.y - 62, grab) - pull * 2 },
        turn: mix(20, 34, grab) - pull * 3,
        size: 1.55,
        curl: mix(0.05, 0.42, ease(t, 0.34, 0.6)),
        thumb: mix(1, 0.35, ease(t, 0.34, 0.6)),
        flip: true,
        spread: 0.5,
        arm: [{ x: -90, y: -70 }]
      },
      t
    );
    him.nearArm();
    // The dust of his heels when she pulls.
    pen.specks('dust', 16, (index) => {
      const life = clamp((t - 0.72 - (index % 4) * 0.03) / 0.7);
      if (life === 0 || life === 1) return null;
      return { x: 420 - slide + (index % 2) * 60 + thrown(life, 0, 1) * (16 + index * 2.4), y: FLOOR - thrown(life, 0, 1) * (4 + (index % 5) * 7), size: 2.6 * (1 - life), ink: 'paper' };
    });
  }
};

// ---------- What he is, between braces ----------

/** One of the two, from its top to its foot. Its point goes out. */
export const brace = (x: number, side: 1 | -1, high = 1): readonly Point[] =>
  ([[52, 22], [14, 34], [4, 76], [4, 168], [-8, 206], [-34, 222], [-8, 238], [4, 276], [4, 366], [14, 408], [52, 420]] as const).map(([out, y]) => ({ x: x + side * out, y: 221 + (y - 221) * high }));

export const BRACE: Cloth = { lit: 'paper', base: 'canary', shade: 'orange', least: 0.3 };

const programmer: Scene = {
  lasts: 3.6,
  told: 1.9,
  best: 1.4,
  draw(pen, t) {
    const shut = settle(t, 0.12, 0.72, 1.2);
    const hit = swell(t, 0.5, 0.62, 1.05);
    const proud = settle(t, 0.7, 1.15, 1.6);
    const chest = breath(t, 0.28);
    const tight = ease(t, 2, 3.6) * 7;
    pen.light({ at: { x: -0.5, y: -0.7 }, near: 0.75, rest: 0.3 });
    pen.ribbon('brace.left', brace(mix(-20, 150, shut) + tight - chest, 1), 13.5, BRACE, {}, { pieces: 34 });
    pen.ribbon('brace.right', brace(mix(680, 510, shut) - tight + chest, -1), 13.5, BRACE, {}, { pieces: 34 });
    floor(pen, 'floor', FLOOR + 6, 330, 150);
    const size = 1.32;
    const hips: Point = { x: 330, y: FLOOR - STANDING * size + hit * 9 };
    const hand = (side: number): Point => ({ x: hips.x + side * mix(30, 45, proud) * size, y: hips.y - mix(2, 14, proud) * size });
    body(
      pen,
      'him',
      {
        at: hips,
        size,
        turn: 0.1,
        lean: -3 * proud,
        hunch: 0.5 * hit,
        head: { turn: through(t, [0, -0.34], [0.5, 0.3], [0.9, 0.2], [2.2, 0.16], [2.7, -0.2]), tilt: chest * 0.6, nod: mix(4, -7, proud) + hit * 12 },
        face: { eyes: blink(t, 2) * mix(1, 0.86, proud), smile: mix(0, 0.85, proud), raise: 0.5 * proud + hit * 0.6, look: { x: through(t, [0, -0.6], [0.45, 0.6], [0.95, 0]), y: 0 } },
        near: { ...hand(-1), bend: { x: -1, y: 0.1 }, turn: 60 * proud },
        far: { ...hand(1), bend: { x: 1, y: 0.1 }, turn: -60 * proud },
        nearFoot: { x: 306, y: FLOOR - 13 },
        farFoot: { x: 354, y: FLOOR - 13 }
      },
      HIM
    ).all();
  }
};

// ---------- He typed. Now somebody else does ----------

const typing: Scene = {
  lasts: 3.8,
  told: 2.4,
  best: 0.7,
  draw(pen, t) {
    // Fast, then a last word, then nothing. The hands stay in the air for a moment before they give up.
    const works = 1 - ease(t, 0.95, 1.25);
    const tap = (phase: number): number => Math.max(0, sway(t, 5.2, phase)) * works;
    const leave = ease(t, 1.35, 2.05);
    const light = mix(1, 0.4, ease(t, 1.3, 2));
    const hinge: Point = { x: 236, y: DESK_Y - 10 };
    pen.light({ at: { x: 262, y: 226 }, reach: mix(120, 330, light), near: 0.5, rest: 0.22 });
    floor(pen, 'floor', FLOOR + 6, 330, 270);
    office(pen, 470);
    const rest = { near: { x: 412, y: 304 }, far: { x: 396, y: 300 } };
    const over = { near: { x: KEYS.x + 14, y: KEYS.y - 20 }, far: { x: KEYS.x - 12, y: KEYS.y - 20 } };
    const hover = swell(t, 1, 1.3, 1.7) * 9;
    const him = body(
      pen,
      'him',
      sitting(470, t, {
        lean: mix(15, 3, leave),
        hunch: mix(0.42, 0.5, leave),
        head: { turn: -0.6, nod: mix(5, 22, ease(t, 1.7, 2.3)), tilt: sway(t, 2.6) * 1.2 * works },
        face: { eyes: Math.min(blink(t, 4), mix(1, 0.62, leave)), look: { x: -0.5, y: mix(0.4, 0.9, leave) }, smile: mix(0.5, -0.35, leave), brow: mix(0, -0.55, leave) },
        near: { x: mix(over.near.x, rest.near.x, leave), y: mix(over.near.y - tap(0) * 9 - hover, rest.near.y, leave), turn: mix(18, -30, leave) },
        far: { x: mix(over.far.x, rest.far.x, leave), y: mix(over.far.y - tap(0.5) * 9 - hover, rest.far.y, leave), turn: mix(18, -30, leave) }
      }),
      HIM
    );
    seatedAt(him, () => sideLaptop(pen, 'laptop', hinge, 1, 1.12));
    codeUp(pen, { x: 250, y: 210 }, 6, (index) => (t < 0.02 ? 0 : clamp((t + 0.75 - index * 0.29) / 1.5) * (t + 0.75 - index * 0.29 > 0 ? 1 : 0)));
  }
};

const replaced: Scene = {
  lasts: 4.4,
  told: 2.3,
  best: 1.8,
  draw(pen, t) {
    const push = ease(t, 0.5, 1.35);
    const seat = mix(470, 540, push);
    const comes = settle(t, 0, 0.6, 0.9);
    const hinge: Point = { x: 236, y: DESK_Y - 10 };
    pen.light({ at: { x: 262, y: 216 }, reach: 360, near: 0.5, rest: 0.22, ink: 'canary' });
    floor(pen, 'floor', FLOOR + 6, 340, 290);
    office(pen, seat);
    const rolling = swell(t, 0.5, 0.75, 1.4);
    const him = body(
      pen,
      'him',
      sitting(seat, t, {
        lean: mix(3, -3, push) - rolling * 9,
        hunch: mix(0.5, 0.72, ease(t, 1.5, 2.4)),
        head: { turn: mix(-0.6, -0.5, push), nod: through(t, [0, 20], [0.4, -4], [1.7, -2], [2.3, 24], [3.4, 24], [3.9, 4]), tilt: 0 },
        face: { eyes: Math.min(blink(t, 6), 0.92), look: { x: -0.7, y: through(t, [0, 0.6], [0.4, 0], [1.8, 0], [2.3, 0.9], [3.4, 0.9], [3.8, 0]) }, smile: -0.4, brow: -0.8, raise: 0.5 * swell(t, 0.2, 0.5, 1.2) },
        near: { x: seat - 52, y: 306, turn: -26 },
        far: { x: seat - 62, y: 302, turn: -26 },
        nearFoot: { x: seat - 58 - rolling * 24, y: FLOOR - 13, bend: { x: -1, y: -0.6 } },
        farFoot: { x: seat - 42 - rolling * 18, y: FLOOR - 13, bend: { x: -1, y: -0.6 } }
      }),
      HIM
    );
    seatedAt(him, () => sideLaptop(pen, 'laptop', hinge, 1, 1.12));
    // Her fingers never stop.
    const tap = (index: number): number => 0.3 + 0.26 * Math.max(0, sway(t, 3.4, index * 0.27)) * ease(t, 0.5, 0.7);
    herHand(
      pen,
      'her',
      {
        at: { x: mix(120, 214, comes), y: mix(-60, 176, comes) + sway(t, 1.7) * 3 },
        turn: 44 + sway(t, 0.9) * 2,
        size: 1.32,
        curl: [tap(0), tap(1), tap(2), tap(3)],
        thumb: 0.7,
        flip: false,
        spread: 1,
        arm: [{ x: 40, y: -110 }]
      },
      t
    );
    codeUp(pen, { x: 372, y: 190 }, 8, (index) => ((t * 1.25 + index / 8) % 1) * ease(t, 0.6, 0.9));
  }
};

export const HOME = { sleeping, tugging, programmer, typing, replaced };
