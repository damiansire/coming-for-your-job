// The way back: what no screen has, and what she cannot hold. The light comes from him, or from her when she is near.

import type { Point } from '../shapes';
import { blink, body, breath, COWORKER, HIM, ORANGE, SKIN, type Stance } from './cast';
import { behind, chair, DESK_Y, floor, FLOOR, office, seatedAt, sitting } from './desk';
import { cue } from './heard';
import type { Pen, Scene, State } from './pen';
import { hand, herHand, mate, sideLaptop, steam, thermos, type HandPose } from './props';
import { clamp, ease, fall, mix, settle, sway, swell, through, WHOLE } from './time';

// ---------- He used to ask somebody else ----------

/** Where he sits, and where somebody used to. */
const SEAT = 396;
const BESIDE = 552;
const HINGE: Point = { x: 236, y: DESK_Y - 10 };
/** Where the chair next to his has ended up, and how much of it still looks at his desk. */
const EMPTY = { at: BESIDE + 22, faces: 0.42 } as const;

/** What the two of them had between them. The mate is on the desk unless somebody has it. */
function between2(pen: Pen, isServed = false): void {
  thermos(pen, { x: 152, y: DESK_Y - 40 }, 0.6);
  if (!isServed) mate(pen, { x: 192, y: DESK_Y - 21 }, 0.58, -4);
}

const friendly = (t: number, more: Partial<Stance>): Stance => sitting(BESIDE, t, { turn: -0.5, near: { x: BESIDE - 30, y: 306, turn: -20 }, ...more });

/** He starts to go once he has been named, and by then he has been seen laughing. */
const LEAVES = 2.4;

const turning: Scene = {
  lasts: 6.6,
  told: 4.3,
  best: 1.5,
  heard: [cue(WHOLE, 'creak', { take: 0 })],
  draw(pen, t) {
    // Two people at the same screen, laughing at something. Then one, and a chair.
    const laughs = swell(t, WHOLE + 0.2, WHOLE + 0.5, LEAVES);
    const laugh = (phase: number): number => Math.max(0, sway(t, 2.5, phase)) * laughs;
    const goes = clamp((t - LEAVES) / 1.25);
    const alone = ease(t, LEAVES + 0.1, LEAVES + 1);
    const turnsBack = ease(t, LEAVES + 1.25, LEAVES + 1.9);
    pen.light({ at: { x: mix(380, 262, alone), y: mix(-40, 220, alone) }, reach: mix(540, 250, alone), near: 0.5, rest: mix(0.32, 0.19, alone), dim: 'pale' });
    floor(pen, 'floor', FLOOR + 6, 380, 300);
    chair(pen, 'other', mix(BESIDE, EMPTY.at, ease(t, LEAVES + 0.4, LEAVES + 1.9)), mix(1, EMPTY.faces, ease(t, LEAVES + 0.5, LEAVES + 2.3)));
    const pats = ease(t, WHOLE, WHOLE + 0.35);
    const friend = body(
      pen,
      'friend',
      friendly(t, {
        lean: mix(-4, -15, pats) + laugh(0.1) * 5,
        head: { turn: -0.52, nod: mix(2, -7, laughs) - laugh(0.1) * 7, tilt: -5 * laughs },
        face: { eyes: mix(blink(t, 4), 0.05, ease(laughs, 0.4, 0.9)), look: { x: -0.7, y: 0.2 }, raise: 0.5, smile: 0.95, mouth: 0.75 * laughs },
        far: { x: mix(BESIDE - 50, SEAT + 56, pats), y: mix(300, 214, pats) + laugh(0.1) * 5, bend: { x: 0.2, y: 1 }, turn: -20 }
      }),
      COWORKER,
      { blown: goes, wind: { x: 150, y: -190 }, loose: 0.6 * goes }
    );
    friend.farLeg();
    friend.nearLeg();
    friend.torso();
    friend.head();
    friend.nearArm();
    office(pen, SEAT);
    between2(pen);
    const him = body(
      pen,
      'him',
      sitting(SEAT, t, {
        turn: through(t, [WHOLE - 0.2, -0.6], [WHOLE + 0.25, -0.34], [LEAVES + 1.25, -0.34], [LEAVES + 1.9, -0.6]),
        lean: mix(4, 9, turnsBack) + laugh(0) * 5 - 3 * laughs,
        hunch: mix(0.12, 0.5, turnsBack),
        head: {
          turn: through(t, [WHOLE - 0.2, -0.5], [WHOLE + 0.25, 0.36], [LEAVES + 1.25, 0.4], [LEAVES + 1.85, -0.6]),
          nod: through(t, [WHOLE - 0.2, 4], [WHOLE + 0.25, 0], [WHOLE + 0.6, -8], [LEAVES + 0.2, -2], [LEAVES + 0.9, 7], [LEAVES + 1.3, 10], [LEAVES + 2.1, 5]) - laugh(0) * 7,
          tilt: 5 * laughs
        },
        face: {
          eyes: Math.min(blink(t, 5), mix(1, 0.05, ease(laughs, 0.5, 0.95)), mix(1, 0.74, turnsBack)),
          look: { x: through(t, [WHOLE - 0.2, -0.5], [WHOLE + 0.2, 0.8], [LEAVES + 1.25, 0.8], [LEAVES + 1.8, -0.6]), y: through(t, [0, 0.1], [LEAVES + 0.5, 0], [LEAVES + 1.2, 0.5], [LEAVES + 1.9, 0.2]) },
          brow: -0.9 * alone,
          raise: 0.4 * laughs,
          smile: through(t, [WHOLE - 0.2, 0.3], [WHOLE + 0.5, 0.95], [LEAVES + 0.2, 0.7], [LEAVES + 1, -0.35], [LEAVES + 2.1, -0.5]),
          mouth: 0.6 * laughs
        },
        near: { x: SEAT - 46, y: 305, turn: -24 },
        far: { x: mix(SEAT - 62, 322, turnsBack), y: mix(302, DESK_Y - 16, turnsBack), turn: mix(-24, 10, turnsBack) }
      }),
      HIM
    );
    seatedAt(him, () => sideLaptop(pen, 'laptop', HINGE, 1, 1.12));
    // A hand on the shoulder. No screen has one.
    friend.farArm();
  }
};

// ---------- He knew how you were doing ----------

const leaning: Scene = {
  lasts: 6.4,
  told: 2.1,
  best: 1.4,
  draw(pen, t) {
    // The hand comes back for as long as it takes to lean on it. Then there is nothing there, and he stays like that.
    const gone = Math.max(1 - ease(t, 0.12, 0.62), ease(t, 1.7, 2.7));
    const rests = ease(t, 0.5, 1.25);
    const alone = ease(t, 2, 3);
    const chest = breath(t, 0.21);
    pen.light({ at: { x: 262, y: 220 }, reach: 250, near: 0.5, rest: 0.19 + 0.1 * (1 - gone), dim: 'pale' });
    floor(pen, 'floor', FLOOR + 6, 380, 300);
    chair(pen, 'other', EMPTY.at, EMPTY.faces);
    office(pen, SEAT);
    between2(pen);
    const him = body(
      pen,
      'him',
      sitting(SEAT, t, {
        turn: mix(-0.6, -0.46, rests),
        lean: mix(9, 3, rests) + chest * 0.7,
        hunch: mix(0.5, 0.4, rests) - chest * 0.03,
        head: { turn: mix(-0.6, -0.34, rests), nod: mix(5, 9, rests) - chest * 1.6, tilt: 27 * rests },
        face: { eyes: through(t, [0, 0.74], [0.5, 0.6], [1, 0.04], [2.9, 0.04], [3.6, 0.4]), look: { x: mix(-0.6, 0.1, rests), y: mix(0.2, 0.7, rests) }, brow: -0.8, raise: 0.2 * rests, smile: through(t, [0, -0.5], [1.1, 0.3], [2, 0.3], [3.4, -0.2]) },
        near: { x: 350, y: 305, turn: -24 },
        far: { x: 322, y: DESK_Y - 16, turn: 10 }
      }),
      HIM
    );
    seatedAt(him, () => sideLaptop(pen, 'laptop', HINGE, 1, 1.12));
    // Of whoever it was there is only this much.
    const friend = body(pen, 'friend', friendly(t, { lean: -15, far: { x: 446, y: 211 + chest * 1.4, bend: { x: 0.2, y: 1 }, turn: -14 } }), COWORKER, { blown: gone, wind: { x: 110 + alone * 30, y: -170 }, loose: 1.3 });
    pen.veil({ at: { x: 436, y: 214 }, wide: 96, tall: 80, soft: 0.8 });
    friend.farArm();
    pen.veil(null);
  }
};

// ---------- He offers some to the chair where nobody sits, and somebody takes it ----------

const offering: Scene = {
  lasts: 4.8,
  told: 1.9,
  best: 1.9,
  heard: [cue(0.15, 'creak', { take: 1, level: 0.7 })],
  draw(pen, t) {
    const turns = ease(t, 0.1, 0.7);
    const gives = settle(t, 0.25, 0.95, 0.5);
    const comes = settle(t, 0.75, 1.6, 0.35);
    const chest = breath(t, 0.24);
    pen.light({ at: { x: mix(262, 590, comes), y: mix(220, 190, comes) }, reach: mix(250, 380, comes), near: 0.5, rest: mix(0.2, 0.3, comes), ink: comes > 0.3 ? 'canary' : 'paper', dim: 'pale' });
    pen.view({ at: { x: mix(330, 432, turns), y: mix(220, 226, turns) }, zoom: mix(1, 1.12, ease(t, 0, 2.6)) });
    floor(pen, 'floor', FLOOR + 6, 400, 300);
    chair(pen, 'other', EMPTY.at, EMPTY.faces);
    office(pen, SEAT);
    between2(pen, true);
    const cup: Point = { x: mix(350, 520, gives), y: mix(276, 236, gives) - Math.sin(gives * Math.PI) * 14 + chest };
    const him = body(
      pen,
      'him',
      sitting(SEAT, t, {
        turn: mix(-0.46, -0.16, turns),
        lean: mix(3, -7, turns),
        hunch: mix(0.4, 0.14, turns),
        // His head is still a bit to that side.
        head: { turn: mix(-0.34, 0.5, turns), nod: mix(9, 1, turns), tilt: mix(27, 9, turns) },
        face: { eyes: Math.min(blink(t, 4), mix(0.4, 1, turns)), look: { x: 0.7 * turns, y: mix(0.7, 0.2, turns) }, brow: mix(-0.8, -0.2, turns), raise: 0.7 * turns, smile: mix(-0.2, 0.65, ease(t, 0.5, 1.1)) },
        near: { x: cup.x - 13, y: cup.y + 16, bend: { x: 0.2, y: 1 }, turn: 6 },
        far: { x: 322, y: DESK_Y - 16, turn: 10 }
      }),
      HIM
    );
    seatedAt(him, () => {
      sideLaptop(pen, 'laptop', HINGE, 1, 1.12);
      mate(pen, cup, 0.72, 3);
    });
    steam(pen, 'steam', { x: cup.x - 4, y: cup.y - 25 }, t + 0.8, 0.86, ease(t, 0.7, 1));
    // From where nobody sits, and with its palm up for the first time.
    const wrist: Point = { x: mix(800, 648, comes), y: mix(420, 294, comes) + sway(t, 0.3) * 3 };
    herHand(pen, 'her', { at: wrist, turn: 186 + 3 * sway(t, 0.3), size: 1.12, curl: [0.2, 0.24, 0.28, 0.34], thumb: 0.5, spread: 0.34, cupped: true, arm: [{ x: wrist.x + 150, y: wrist.y + 120 }] }, t, { shown: ease(t, 0.7, 1.05) });
  }
};

// ---------- It goes through her. He holds it for her ----------

/** Where the mate is when both have it, close enough to see their fingers, and how big. */
const SHARED: Point = { x: 326, y: 226 };
const CLOSE = 2.1;

/** His hand around it, from the left. Open is 1 when he has let go. */
function hisHand(pen: Pen, cup: Point, open: number, holds: () => void): void {
  const wrist: Point = { x: cup.x - 116, y: cup.y + 34 };
  hand(
    pen,
    'his',
    {
      at: wrist,
      turn: -10 + open * 6,
      size: 2.05,
      curl: [mix(0.36, 0.08, open), mix(0.4, 0.12, open), mix(0.46, 0.16, open), mix(0.54, 0.22, open)],
      thumb: mix(0.72, 1, open),
      spread: 0.7,
      // From the side: what she says is written under this.
      arm: [{ x: wrist.x - 250, y: wrist.y + 100 }, { x: wrist.x - 104, y: wrist.y + 46 }],
      holds
    },
    SKIN,
    {},
    (along) => ({ ...HIM.shirt, there: clamp(along * 2.2) })
  );
}
/** Hers under it, from the right. */
const under = (cup: Point, curl: number): HandPose => ({
  at: { x: cup.x + 112, y: cup.y + 82 },
  turn: 184,
  size: 1.72,
  curl: [curl, curl + 0.03, curl + 0.06, curl + 0.1],
  thumb: 0.62,
  spread: 0.3,
  cupped: true,
  arm: [{ x: cup.x + 400, y: cup.y + 210 }]
});
const nearIt = (pen: Pen, cup: Point): void => pen.light({ at: { x: cup.x + 10, y: cup.y - 96 }, reach: 330, near: 0.6, rest: 0.34 });

const reaching: Scene = {
  lasts: 5.6,
  told: 2.5,
  best: 2.6,
  heard: [cue(0.88, 'whoosh', { take: 1, level: 0.7 }), cue(1.24, 'cup', { take: 0 })],
  draw(pen, t) {
    const lets = ease(t, 0.42, 0.72) * (1 - ease(t, 1.06, 1.26));
    const drops = fall(t, 0.86, 1.28) * 92;
    const lifts = ease(t, 1.55, 2.25);
    const cup: Point = { x: SHARED.x, y: SHARED.y + drops * (1 - lifts) + sway(t, 0.27) * 2 };
    const catches = ease(t, 1.02, 1.28);
    pen.view({ zoom: mix(1, 1.05, ease(t, 0, 5)) });
    nearIt(pen, SHARED);
    // She closes her hand on it, and there is nothing in her hand.
    const through0 = swell(t, 0.86, 1.12, 1.75);
    const curl = through(t, [0, 0.24], [0.6, 0.34], [0.9, 0.62], [1.2, 0.86], [1.6, 0.4], [2.3, 0.36]);
    const state: State = { blown: 0.5 * through0, wind: { x: 30, y: 60 }, loose: 1.5 + through0 * 3 };
    herHand(pen, 'her', under(SHARED, curl), t, state);
    hisHand(pen, { x: cup.x - lets * 74, y: mix(SHARED.y, cup.y, catches) + lets * 10 }, lets, () => mate(pen, cup, CLOSE, -3 + 7 * through0));
    steam(pen, 'steam', { x: cup.x - 14, y: cup.y - 72 }, t + 0.8, 1.8, 1);
  }
};

const returning: Scene = {
  lasts: 4.2,
  told: 1.6,
  best: 1.1,
  heard: [cue(0.55, 'cup', { take: 0 })],
  draw(pen, t) {
    // She pushes it back to him, and her hand goes away open.
    const gives = settle(t, 0.1, 0.8, 0.4);
    const leaves = ease(t, 0.95, 1.8);
    const cup: Point = { x: SHARED.x - gives * 92, y: SHARED.y + gives * 12 + sway(t, 0.27) * 2 };
    pen.view({ zoom: 1.05 });
    nearIt(pen, cup);
    const hers = under({ x: cup.x + gives * 6, y: cup.y }, mix(0.36, 0.1, leaves));
    herHand(pen, 'her', { ...hers, at: { x: hers.at.x + leaves * 96, y: hers.at.y + leaves * 8 + swell(t, 1.5, 1.8, 2.2) * 12 }, turn: 184 - swell(t, 1.5, 1.8, 2.2) * 12, spread: mix(0.3, 0.6, leaves) }, t);
    hisHand(pen, cup, 0, () => mate(pen, cup, CLOSE, -3 - gives * 4));
  }
};

// ---------- You only say thank you when you do not want any more ----------

const correcting: Scene = {
  lasts: 4.8,
  told: 2.1,
  best: 1.1,
  draw(pen, t) {
    const noes = ease(t, 0.12, 0.3) * (1 - ease(t, 1.75, 2.2));
    const shakes = sway(t, 1.35) * noes;
    const wags = sway(t, 2.1, 0.2);
    const ready = settle(t, 1.9, 2.5, 0.7);
    pen.light({ at: { x: 470, y: 60 }, reach: 430, near: 0.6, rest: 0.34 });
    const flask: Point = { x: 462 + ready * 22, y: 300 - ready * 26 };
    const him = body(
      pen,
      'him',
      {
        at: { x: 292, y: 456 },
        size: 1.48,
        turn: 0.3,
        lean: 2 + ready * 4,
        head: { turn: 0.26 + shakes * 0.34, nod: mix(2, 6, ready), tilt: -4 + shakes * 3 },
        face: { eyes: Math.min(blink(t, 5), mix(1, 0.55, noes)), look: { x: 0.7, y: 0.1 + 0.3 * ready }, raise: 0.8, brow: -0.1, smile: 0.7, mouth: 0.4 * noes * Math.max(0, sway(t, 2.7)) },
        near: { x: 184 + wags * 9 * noes, y: mix(298, 338, ready), bend: { x: -0.7, y: 1 }, turn: -4 },
        far: { x: flask.x - 22, y: flask.y + 14, bend: { x: 0.3, y: 1 }, turn: -8 }
      },
      HIM
    );
    behind(pen, 410, () => {
      him.torso();
      him.head();
    });
    pen.ribbon('table', [{ x: 60, y: 408 }, { x: 620, y: 408 }], 9, ORANGE, {}, { pieces: 6 });
    mate(pen, { x: 528, y: 367 }, 1.12, 2);
    thermos(pen, flask, 1.24, 6 + ready * 22);
    him.farArm();
    him.nearArm();
    // The finger that says no.
    const { hand: wrist, elbow } = him.near;
    const goes = Math.atan2(wrist.y - elbow.y, wrist.x - elbow.x) + wags * 0.42 * noes;
    const out = (long: number): Point => ({ x: wrist.x + Math.cos(goes) * long, y: wrist.y + Math.sin(goes) * long });
    pen.ribbon('finger', [out(20), out(44)], 6.4, SKIN, {}, { pieces: 4, fine: 1.4 });
  }
};

const refilling: Scene = {
  lasts: 5,
  told: 1.9,
  best: 1.8,
  heard: [cue(0.5, 'cup', { take: 1 }), cue(0.95, 'pour')],
  draw(pen, t) {
    // She brings it nearer, on the table, which is how she can.
    const nears = settle(t, 0.1, 0.7, 0.4);
    const pours = ease(t, 0.55, 1) * (1 - ease(t, 3.1, 3.7));
    const flows = clamp((t - 0.95) / 0.28);
    const ends = clamp((t - 3.05) / 0.3);
    const cup: Point = { x: mix(430, 372, nears), y: 300 };
    nearIt(pen, { x: cup.x, y: cup.y - 20 });
    pen.ribbon('table', [{ x: 30, y: 372 }, { x: 660, y: 372 }], 9, ORANGE, {}, { pieces: 6 });
    const flask: Point = { x: 196 + pours * 6, y: 150 - pours * 10 };
    let spout = flask;
    const wrist: Point = { x: flask.x - 104, y: flask.y + 44 };
    hand(
      pen,
      'his',
      {
        at: wrist,
        turn: -14,
        size: 1.9,
        curl: [0.42, 0.46, 0.5, 0.56],
        thumb: 0.6,
        spread: 0.7,
        arm: [{ x: wrist.x - 200, y: wrist.y + 170 }, { x: wrist.x - 86, y: wrist.y + 66 }],
        holds: () => {
          spout = thermos(pen, flask, 1.78, mix(18, 72, pours));
        }
      },
      SKIN,
      {},
      (along) => ({ ...HIM.shirt, there: clamp(along * 2.2) })
    );
    mate(pen, cup, CLOSE, -2);
    herHand(pen, 'her', { ...under(cup, 0.3), at: { x: cup.x + 158, y: cup.y + 34 }, turn: 188, spread: 0.7, cupped: false, flip: true, thumb: 0.6 }, t);
    const mouth: Point = { x: cup.x - 6, y: cup.y - 62 };
    pen.specks('water', 54, (index) => {
      const share = (index + ((t * 30) % 1)) / 54;
      if (flows <= 0 || share > flows || share < ends) return null;
      return { x: mix(spout.x, mouth.x, Math.sqrt(share)), y: mix(spout.y, mouth.y, share ** 1.25), size: 3.1 - share * 0.8, ink: index % 4 === 0 ? 'pale' : 'paper' };
    });
    steam(pen, 'steam', { x: cup.x - 14, y: cup.y - 74 }, t + 0.4, 1.9, ease(t, 1.1, 1.5));
  }
};

export const BACK = { turning, leaning, offering, reaching, returning, correcting, refilling };
