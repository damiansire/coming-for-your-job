// It is as dark as at the start, and he is awake again. This time it is not her he wants to write to.

import type { Point } from '../shapes';
import { blink, body, breath, HIM, ORANGE, type Body, type Stance } from './cast';
import { FLOOR } from './desk';
import { cue } from './heard';
import { inBed, message, OVER_HIM } from './home';
import type { Cloth, Pen, Scene } from './pen';
import { bar, sideLaptop } from './props';
import { ball, ring } from './things';
import { clamp, ease, mix, settle, sway, swell, through, WHOLE } from './time';

/** When he shuts the computer, in the last picture. Every star that is not telling the end goes out with it (stage.ts). */
export const SHUTS_AT = 2.25;

// ---------- The window of somebody else, far away. In all of these it is in the same place ----------

const PANE = { x: 580, y: 110, half: 35, tall: 47 } as const;
const DARK_GLASS: Cloth = { lit: 'pale', base: 'pale', shade: 'pale', flat: 0.3, gain: 0.3, least: 0.05 };
const LIT_GLASS: Cloth = { lit: 'canary', base: 'canary', shade: 'canary', flat: 0.5, gain: 0.56, least: 0.1 };
const FRAME: Cloth = { lit: 'pale', base: 'pale', shade: 'pale', flat: 0.5, least: 0.3 };

/** With its light off, or on and somebody writing in there, which is how it looks from outside: three dots. */
function farWindow(pen: Pen, t: number, isOn: boolean, writes: number): void {
  const { x, y, half, tall } = PANE;
  pen.light({ at: { x: 0, y: -1 }, near: 0.8, rest: 0.5 });
  pen.ribbon('far.glass', [{ x, y: y - tall }, { x, y: y + tall }], half, isOn ? LIT_GLASS : DARK_GLASS, {}, { cut: true, pieces: 3, fine: 0.8 });
  for (const side of [-1, 1]) bar(pen, `far.side${side}`, { x: x + side * (half + 4), y: y - tall - 4 }, { x: x + side * (half + 4), y: y + tall + 4 }, 3.4, FRAME, {}, { fine: 1.6 });
  bar(pen, 'far.top', { x: x - half - 8, y: y - tall - 4 }, { x: x + half + 8, y: y - tall - 4 }, 3.4, FRAME, {}, { fine: 1.6 });
  bar(pen, 'far.sill', { x: x - half - 15, y: y + tall + 7 }, { x: x + half + 15, y: y + tall + 7 }, 5, FRAME, {}, { fine: 1.6 });
  // The panes over the one that opens.
  bar(pen, 'far.rail', { x: x - half, y: y - tall * 0.42 }, { x: x + half, y: y - tall * 0.42 }, 2.2, FRAME, {}, { fine: 1.6 });
  bar(pen, 'far.post', { x, y: y - tall }, { x, y: y - tall * 0.42 - 3 }, 2.2, FRAME, {}, { fine: 1.6 });
  for (const index of [0, 1, 2]) {
    const beats = Math.max(0, sway(t, 0.85, -index * 0.16));
    pen.dot(`far.dot-${index}`, x + (index - 1) * 21, y + 17 - beats * 9, writes * mix(5.4, 8.2, beats), 'paper');
  }
}

/** The bed from a bit further away, so there is room for a window. */
const FROM_AFAR = { at: { x: 372, y: 208 }, zoom: 0.86 } as const;
/** Where that window is for whoever is in bed, from there. */
const THERE: Point = { x: 372 + (PANE.x - 330) / 0.86, y: 208 + (PANE.y - 220) / 0.86 };

/** What he has written to him: it goes across, and it stays outside. */
function across(share: number): Point {
  const near = Math.min(1, share);
  return { x: mix(OVER_HIM.x + 4, THERE.x - 26, near), y: mix(OVER_HIM.y - 12, THERE.y + 14, near) - Math.sin(near * Math.PI) * 86 };
}

// ---------- Are you awake? It is not for her, and she is the one who answers ----------

const texting: Scene = {
  lasts: 3.8,
  told: 2,
  best: 1.5,
  heard: [cue(0.42, 'tap'), cue(0.5, 'whoosh', { take: 0 }), cue(2.44, 'note', { take: 5 }), cue(2.44, 'buzz')],
  draw(pen, t) {
    farWindow(pen, t, false, 0);
    pen.view(FROM_AFAR);
    const press = swell(t, 0.36, 0.46, 0.72);
    const sent = clamp((t - 0.45) / 1.35);
    // Hers comes from above, and at once.
    const comes = ease(t, 2.12, 2.44);
    const lands = swell(t, 2.4, 2.52, 3);
    const phone: Point = { x: OVER_HIM.x, y: OVER_HIM.y + sway(t, 0.21) * 1.6 + press * 5 + lands * 7 };
    inBed(pen, t, {
      phone,
      on: 0.86 + 0.14 * sway(t, 0.3) * (1 - lands) - 0.3 * swell(t, 0.4, 0.46, 0.6),
      taps: press,
      nod: through(t, [0, 8], [0.5, 8], [1.2, -6], [2.3, -6], [2.6, 7], [3.8, 7]),
      tilt: through(t, [0, -38], [0.6, -38], [1.3, -30], [2.3, -30], [2.6, -39], [3.8, -39]),
      face: {
        eyes: blink(t, 6),
        look: { x: through(t, [0, 0.2], [0.6, 0.2], [1.1, 0.9], [2.3, 0.9], [2.5, 0.2]), y: through(t, [0, -0.1], [0.6, -0.4], [1.2, -0.6], [2.3, -0.6], [2.5, -0.2]) },
        raise: through(t, [0, 0], [1.2, 0.6], [2.4, 0.4], [2.6, 1], [3.8, 0.8]),
        brow: -0.6,
        smile: through(t, [0, -0.05], [1.2, 0.2], [2.4, 0.2], [2.7, -0.4])
      }
    });
    // It waits at the window. Nobody opens.
    const waits = 1 - 0.45 * ease(t, 2.6, 3.8);
    pen.specks('message', 26, (index) => {
      const share = ease(sent, 0, 1) * 1.42 - index * 0.016;
      if (sent <= 0 || share <= 0) return null;
      const isThere = share >= 1;
      return { ...across(share), size: (index === 0 ? 7 + 0.9 * sway(t, 0.7) : isThere ? 0 : 3.4 * (1 - index / 26)) * waits, ink: index === 0 ? 'paper' : 'canary' };
    });
    message(pen, 'hers', comes, (share) => ({ x: mix(356, phone.x + 4, share), y: mix(-150, phone.y - 9, share) }), 1 - ease(t, 2.44, 2.56));
    ring(pen, 'hers.ring', { x: phone.x, y: phone.y - 4 }, clamp((t - 2.42) / 0.8), 74, 'canary', 32);
  }
};

// ---------- That was not for her ----------

const shielding: Scene = {
  lasts: 3,
  told: 1.2,
  best: 1,
  heard: [cue(0.3, 'rub', { take: 0 })],
  draw(pen, t) {
    farWindow(pen, t, false, 0);
    pen.view(FROM_AFAR);
    // Face down on his chest, and a hand over it.
    const hides = settle(t, 0.06, 0.5, 0.8);
    const phone: Point = { x: mix(OVER_HIM.x, 258, hides), y: mix(OVER_HIM.y, 256, hides) + breath(t, 0.3) * -2 * hides };
    inBed(pen, t, {
      phone,
      on: mix(0.9, 0.22, ease(t, 0.14, 0.42)),
      covered: hides,
      nod: mix(7, -13, hides),
      tilt: mix(-39, -33, hides),
      face: { eyes: Math.min(blink(t, 2), 1), look: { x: 0.35, y: mix(-0.2, -0.95, hides) }, raise: mix(0.8, 0.2, hides), brow: mix(-0.6, 0.55, hides), smile: -0.5 }
    });
    pen.specks('message', 26, (index) => (index === 0 ? { ...across(1), size: 4 + 0.8 * sway(t, 0.7), ink: 'paper' } : null));
  }
};

// ---------- What he had asked her for is done. He is looking at the window ----------

const SEAT: Point = { x: 282, y: 340 };
const HINGE: Point = { x: 158, y: 350 };
const LAP = 0.98;
const SHEET: Cloth = { lit: 'paper', base: 'pale', shade: 'pale', least: 0.22 };

/** The end of the bed, with the computer on it. */
function bedside(pen: Pen, open: number): { readonly screen: Point; readonly keys: Point } {
  pen.ribbon('bed.head', [{ x: -92, y: 262 }, { x: -96, y: 340 }, { x: -96, y: 410 }], 10, ORANGE, {}, { pieces: 6 });
  bar(pen, 'bed.foot', { x: 306, y: 398 }, { x: 307, y: FLOOR + 6 }, 7, ORANGE);
  pen.ribbon('bed.mattress', [{ x: -74, y: 380 }, { x: 306, y: 380 }], 25, SHEET, {}, { pieces: 10 });
  return sideLaptop(pen, 'laptop', HINGE, 1, LAP, open);
}

/** Him on the end of the bed, towards the window. */
const seated = (t: number, more: Partial<Stance>): Stance => ({
  at: SEAT,
  size: 1.2,
  turn: 0.6,
  hunch: 0.3 + breath(t) * 0.03,
  nearFoot: { x: SEAT.x + 60, y: FLOOR - 13, bend: { x: 1, y: -1 } },
  farFoot: { x: SEAT.x + 82, y: FLOOR - 13, bend: { x: 1, y: -1 } },
  ...more
});
const sits = (him: Body, phone: () => void): void => {
  him.farLeg();
  him.farArm();
  him.nearLeg();
  him.torso();
  him.head();
  phone();
  him.nearArm();
};
/** The phone in his hand, over his knees. */
const HELD: Point = { x: SEAT.x + 72, y: SEAT.y - 44 };
const held = (pen: Pen, on: number) => (): void => pen.ribbon('phone', [{ x: HELD.x - 6, y: HELD.y - 15 }, { x: HELD.x + 6, y: HELD.y + 13 }], 4.6, { lit: 'paper', base: 'paper', shade: 'paper', flat: mix(0.25, 1, on) }, {}, { pieces: 3, fine: 1.6 });

/** Every time the ball is on the ground: when, and where. It knocks each time a bit softer. */
const HOPS = [
  { at: 0.95, x: 196 },
  { at: 1.42, x: 268 },
  { at: 1.86, x: 344 },
  { at: 2.24, x: 408 },
  { at: 2.54, x: 452 },
  { at: 2.74, x: 474 }
] as const;
const GROUND = FLOOR - 21;

/** Out of the screen, over the bed and along the floor. */
function ballAt(t: number): { readonly at: Point; readonly flat: number } {
  const first = HOPS[0];
  const last = HOPS[HOPS.length - 1] ?? first;
  if (t < first.at) {
    const goes = clamp((t - 0.25) / (first.at - 0.25));
    return { at: { x: mix(HINGE.x + 2, first.x, goes), y: mix(HINGE.y - 44, GROUND, goes ** 1.5) - Math.sin(goes * Math.PI) * 128 }, flat: 0 };
  }
  if (t >= last.at) {
    // It asks whether there is anything else.
    const asks = Math.max(0, Math.sin(clamp((t - 3.5) / 0.42) * Math.PI));
    return { at: { x: last.x, y: GROUND - asks * 26 }, flat: 0.16 * (swell(t, last.at, last.at + 0.05, last.at + 0.24) + swell(t, 3.38, 3.48, 3.56) + swell(t, 3.9, 3.95, 4.1)) };
  }
  const index = HOPS.findIndex((hop, at) => t >= hop.at && t < (HOPS[at + 1]?.at ?? Infinity));
  const [from, to] = [HOPS[index] ?? first, HOPS[index + 1] ?? last];
  const share = (t - from.at) / (to.at - from.at);
  const high = 210 * (to.at - from.at) ** 1.35;
  const touches = Math.max(1 - share * 7, 1 - (1 - share) * 7, 0);
  return { at: { x: mix(from.x, to.x, share), y: GROUND - Math.sin(share * Math.PI) * high + touches * 3 }, flat: 0.3 * touches };
}

const bouncing: Scene = {
  lasts: 5,
  told: 4,
  best: 2.9,
  heard: [cue(0.2, 'idea', { level: 0.8 }), ...HOPS.map((hop, index) => cue(hop.at, 'ball', { level: 1.3 - index * 0.16 })), cue(3.92, 'ball', { level: 0.6 })],
  draw(pen, t) {
    farWindow(pen, t, false, 0);
    const { at, flat } = ballAt(t);
    const out = ease(t, 0.18, 0.5);
    pen.light({ at: { x: HINGE.x + 26, y: HINGE.y - 46 }, reach: 200, near: 0.55, rest: 0.2, dim: 'pale' });
    const { screen } = bedside(pen, 1);
    const him = body(
      pen,
      'him',
      seated(t, {
        lean: 7,
        head: { turn: 0.66, nod: -11 + sway(t, 0.13) * 1.5, tilt: -3 },
        face: { eyes: blink(t, 8), look: { x: 0.8, y: -0.4 }, brow: -0.6, raise: 0.4, smile: -0.15 },
        near: { x: HELD.x - 2, y: HELD.y + 10, bend: { x: -0.3, y: 1 } },
        far: { x: HELD.x + 8, y: HELD.y + 14, bend: { x: 0.2, y: 1 } }
      }),
      HIM
    );
    sits(him, held(pen, 0.5));
    // What comes out of the screen when something is done.
    ring(pen, 'done', screen, clamp((t - 0.2) / 0.8), 96, 'canary', 36);
    const looks = ease(t, 2.6, 2.9);
    ball(pen, 'ball', at, mix(0.2, 0.86, out), flat, { x: mix(0.8, -0.8, looks), y: mix(-0.1, -0.7, looks) }, blink(t + 0.6, 1));
  }
};

// ---------- He shuts it. All there is left is the window, and somebody in it who is writing ----------

/** Somebody turns on the light, over there. */
const LIGHTS_AT = SHUTS_AT + 0.75;

const closing: Scene = {
  lasts: 7.2,
  told: SHUTS_AT + 1.85,
  best: SHUTS_AT + 1.75,
  heard: [cue(SHUTS_AT, 'lid'), cue(LIGHTS_AT + 0.15, 'note', { take: 5, level: 0.6 })],
  draw(pen, t) {
    const lights = ease(t, LIGHTS_AT, LIGHTS_AT + 0.3);
    farWindow(pen, t, t > LIGHTS_AT, lights);
    // He does not even look at it. The dark comes from all sides and ends where the light came from.
    const reaches = ease(t, WHOLE, WHOLE + 0.6);
    // As slowly as whoever is not sure that he wants to.
    const shuts = ease(t, SHUTS_AT - 1, SHUTS_AT);
    const goes = ease(t, SHUTS_AT - 0.16, SHUTS_AT + 0.3);
    pen.veil({ at: { x: HINGE.x + 34, y: HINGE.y - 8 }, wide: mix(900, 1, goes), tall: mix(700, 1, goes), soft: mix(0.05, 0.7, goes) });
    pen.light({ at: { x: HINGE.x + 26, y: mix(HINGE.y - 46, HINGE.y - 8, shuts) }, reach: mix(200, 60, shuts), near: 0.55, rest: 0.2, dim: 'pale' });
    bedside(pen, 1 - shuts);
    const top: Point = { x: mix(HINGE.x - 18, HINGE.x + 66, shuts), y: HINGE.y - 4 - Math.cos(shuts * 1.5) * 64 };
    const him = body(
      pen,
      'him',
      seated(t, {
        lean: mix(7, -13, reaches) + shuts * 3,
        head: { turn: 0.66, nod: mix(-11, -5, reaches), tilt: mix(-3, 5, reaches) },
        face: { eyes: blink(t, 8), look: { x: 0.8, y: -0.4 }, brow: -0.3, raise: 0.3, smile: mix(-0.15, 0.25, ease(t, 0.3, 0.9)) },
        near: { ...{ x: mix(HELD.x - 2, top.x + 6, reaches), y: mix(HELD.y + 10, top.y - 6, reaches) }, bend: { x: -0.4, y: 1 }, turn: 16 * reaches },
        far: { x: HELD.x + 8, y: HELD.y + 14, bend: { x: 0.2, y: 1 } }
      }),
      HIM
    );
    sits(him, held(pen, 0.5));
    ball(pen, 'ball', { x: 474, y: GROUND }, 0.86, 0, { x: -0.8, y: -0.7 }, blink(t + 0.6, 1));
    pen.veil(null);
  }
};

export const LATE = { texting, shielding, bouncing, closing };
