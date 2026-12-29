// What it costs, and who pays for it. The sun is going down: the light in these goes out, or comes from something small.

import type { Point } from '../shapes';
import { ANIMATOR, blink, body, BOY, breath, CANARY, DARK, HER, HIM, MANAGER, MASTER, ORANGE, PALE, PAPER, RED, SKIN, type Body, type Look } from './cast';
import { floor, FLOOR } from './desk';
import { footfalls, planted, running as runningLegs, standing, walking, type Going } from './gait';
import { cue, cues, every } from './heard';
import type { Cloth, Form, Pattern, Pen, Scene } from './pen';
import { bar, between, box, disc, from, hand, STARLIGHT } from './props';
import { glint, ring, word } from './things';
import { clamp, ease, hashed, mix, settle, sway, swell, through, thrown, WHOLE } from './time';

const flat = (ink: 'paper' | 'over' | 'orange' | 'canary' | 'pale' | 'red', much = 0.8): Cloth => ({ lit: ink, base: ink, shade: ink, flat: much });

/** Whoever does voices. */
const VOICE: Look = { hair: 'short', hairCloth: PALE, shirt: RED, legs: DARK, shoes: PAPER, sleeve: 0.5 };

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

/** The light goes out, comes back for a moment, and that was it. */
const OUT = 1.24;
const LAST_FLASH = { from: OUT + 0.09, until: OUT + 0.16 } as const;

const studio: Scene = {
  lasts: 4.6,
  told: 3.2,
  best: 0.8,
  heard: [cue(OUT, 'lamp', { take: 1 }), cue(LAST_FLASH.until, 'lamp', { take: 0 }), cue(3.05, 'cup', { take: 1, level: 0.7 })],
  draw(pen, t) {
    const size = 1.24;
    const isOn = t < OUT || (t > LAST_FLASH.from && t < LAST_FLASH.until);
    // He gives it everything until the light goes out. Then there is only what he does with his hands.
    const gives = 1 - ease(t, OUT, OUT + 0.3);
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
        hunch: mix(0.42, 0.05, gives) + breath(t) * 0.06,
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

// ---------- The first question, turned around: this time it is him who pulls ----------

const DRAWN: Form = {
  box: { left: -66, top: -50, width: 132, height: 100 },
  pieces: [
    { d: box(-64, -48, 128, 96, 5), cloth: flat('paper', 0.74), round: 0 },
    { d: disc(0, 4, 27), cloth: { lit: 'canary', base: 'orange', shade: 'red', least: 0.4 } },
    { d: `${disc(-8, -1, 4)} ${disc(8, -1, 4)}`, cloth: flat('over', 0), round: 0 }
  ],
  fine: 1.1
};

/** Where she is, far to the right of him: his arm gets there all the same. */
const HERS_X = 930;

const taking: Scene = {
  lasts: 5.6,
  told: 3.9,
  best: 3.6,
  heard: [cue(0.62, 'page', { take: 2 }), cue(0.74, 'tug', { take: 0, level: 1.4 }), cue(1.14, 'page', { take: 0 })],
  draw(pen, t) {
    // A hand made of stars comes for her drawing, as one came for his laptop. Then we follow the arm to see whose it is.
    const comes = settle(t, 0.1, 0.62, 0.6);
    const tugs = swell(t, 0.72, 0.9, 1.1);
    const wins = ease(t, 1.12, 1.5);
    const follows = ease(t, 1.45, 3);
    const knows = ease(t, 3.05, 3.6);
    const drops = ease(t, 3.7, 4.7);
    const look: Point = { x: mix(812, 330, follows), y: 222 };
    pen.view({ at: look, zoom: mix(1.12, 1, follows) });
    pen.light({ at: { x: 0.4, y: -0.8 }, near: 0.66, rest: mix(0.34, 0.28, knows) });
    floor(pen, 'floor', FLOOR + 5, mix(820, 300, follows), 340);
    // The page goes with the hand, and the hand comes back to him while we go along the arm.
    const page: Point = { x: mix(mix(812 - tugs * 26, 742, wins), 398, ease(t, 1.7, 3.15)), y: 238 + tugs * 4 + sway(t, 0.6) * 2 * wins + drops * 34 };
    const tilt = tugs * 7 - 5 * wins * (1 - drops);
    const lost = ease(t, 1.3, 1.9);
    const size = 1.2;
    const legs = standing(HERS_X - 12 * tugs, FLOOR, size, 17, -1);
    const reaches: Point = { x: legs.at.x - 100, y: legs.at.y - 62 };
    const her = body(
      pen,
      'her',
      {
        ...legs,
        size,
        turn: -0.52,
        lean: 5 + tugs * 12 + lost * 9,
        head: { turn: -0.54, nod: 4 - lost * 6 },
        face: { eyes: blink(t, 3), look: { x: -0.8, y: 0.2 }, brow: -0.9 * ease(t, 0.4, 0.9), raise: 0.9 * lost, smile: mix(0.4, -0.8, ease(t, 0.5, 1)), mouth: 0.4 * swell(t, 1.1, 1.4, 2.2) },
        near: { ...between({ x: page.x + 58, y: page.y + 14 }, reaches, lost), bend: { x: 0.3, y: 1 } },
        far: { ...between({ x: page.x + 44, y: page.y - 18 }, { x: reaches.x + 10, y: reaches.y - 34 }, lost), bend: { x: -0.2, y: 1 } }
      },
      ANIMATOR,
      // The sky is wider than the picture, and once we are with him she would still be there, behind what he says.
      { shown: 1 - ease(t, 1.95, 2.6) }
    );
    her.farLeg();
    her.nearLeg();
    her.farArm();
    her.torso();
    her.head();
    const hisSize = 1.3;
    const his = standing(170, FLOOR, hisSize, 18);
    // On a very wide screen he would be there from the start, and it would be no question whose arm it is.
    const shows = ease(t, 1.5, 2);
    const him = body(
      pen,
      'him',
      {
        ...his,
        size: hisSize,
        turn: 0.5,
        lean: mix(9, 1, knows),
        hunch: 0.3 * knows + breath(t) * 0.06,
        head: { turn: mix(0.54, 0.44, knows), nod: through(t, [0, 0], [3, -2], [3.5, 12], [4.5, 17]), tilt: 5 * knows },
        face: {
          eyes: Math.min(blink(t, 5), 1),
          look: { x: 0.8, y: through(t, [0, 0], [3, 0], [3.4, 0.6], [4.6, 0.8]) },
          brow: mix(0.2, -1, knows),
          raise: 0.9 * swell(t, 2.9, 3.3, 4.4),
          smile: mix(0.3, -0.7, knows)
        },
        near: { x: his.at.x - 38, y: his.at.y + 6 },
        // Only the shoulder: the rest of this arm is the long one.
        far: { x: his.at.x + 90, y: his.at.y - 76, bend: { x: 0, y: 1 } }
      },
      HIM,
      { shown: shows }
    );
    // One arm, from what everybody took for her hand to his shoulder. It turns into his on the way.
    const wrist: Point = { x: mix(520, page.x - 70, comes), y: page.y + 18 };
    const from0 = him.far.shoulder;
    const long = wrist.x - from0.x;
    const waves = (share: number): Point => ({ x: from0.x + long * share, y: mix(from0.y + 6, wrist.y, share) + Math.sin(share * Math.PI) * (16 + sway(t, 0.5, share) * 5) });
    const turnsInto = mix(0.72, 1.3, ease(t, 1.9, 3));
    const sleeve = (along: number): Cloth => ({ ...PALE, there: mix(clamp((along - 0.35) / 0.25), 1, shows) });
    him.farLeg();
    pen.ribbon('arm', [0, 0.17, 0.34, 0.5, 0.67, 0.84, 1].map(waves), (along) => mix(17, 14, along), (along) => (along < turnsInto - 0.16 ? sleeve(along) : along < turnsInto ? { ...sleeve(along), flecks: { ink: 'canary', share: clamp((along - turnsInto + 0.16) / 0.16), size: 0.42 } } : { ...STARLIGHT, there: 0.9 }), {}, { pieces: 26 });
    him.nearLeg();
    him.torso();
    him.head();
    him.nearArm();
    pen.form('page', DRAWN, { ...page, turn: tilt, size: 1.04 });
    her.nearArm();
    const flesh = ease(t, 2.3, 3);
    hand(pen, 'hand', { at: wrist, turn: -4, size: 1.12, curl: [0.32, 0.36, 0.42, 0.5], thumb: 0.5, flip: false, spread: 0.7 }, flesh < 0.5 ? STARLIGHT : SKIN, { loose: 1.4 * (1 - flesh) });
  }
};

// ---------- What he would ask, if he still had what he asked with ----------

const mouthing: Scene = {
  lasts: 5,
  told: 3.4,
  best: 1.2,
  draw(pen, t) {
    // He comes up to the microphone and says it, all of it. There is nothing to hear.
    const nears = settle(t, 0, 0.7, 0.4);
    const says = ease(t, 0.55, 0.75) * (1 - ease(t, 2.5, 2.7));
    const words = says * clamp(0.42 + 0.4 * Math.sin(t * 11.3) + 0.36 * Math.sin(t * 6.1 + 1));
    const ends = ease(t, 2.6, 3.2);
    const size = 1.72;
    pen.view({ at: { x: 330, y: 214 }, zoom: mix(0.98, 1.06, ease(t, 0, 4)) });
    pen.light({ at: { x: -0.35, y: -0.9 }, near: 0.42, rest: 0.2, dim: 'pale' });
    // He fades out at the chest: what he says is written right under it.
    pen.veil({ at: { x: 330, y: 186 }, wide: 470, tall: 226, soft: 0.28 });
    pen.ribbon('sign', [{ x: 92, y: 58 }, { x: 166, y: 58 }], 19, { ...flat('pale', 0.1), least: 0.2 }, {}, { cut: true, pieces: 3 });
    const actor = body(
      pen,
      'him',
      {
        at: { x: 372 - nears * 14, y: 462 },
        size,
        turn: -0.2,
        lean: nears * 6 - ends * 4,
        hunch: breath(t, 0.22) * 0.06 * ends,
        head: { turn: mix(-0.34, -0.06, ease(t, 0.3, 0.8)), nod: 3 + words * 3 + ends * 9, tilt: 3 * sway(t, 0.35) },
        face: { eyes: Math.min(blink(t, 3), mix(1, 0.72, ends)), look: { x: mix(-0.6, 0, ease(t, 0.3, 0.8)), y: 0.5 * ends }, brow: -0.9, raise: 0.6 * says, smile: -0.4 - 0.3 * ends, mouth: words },
        near: { x: 446, y: 420 },
        far: { x: 262, y: 420 }
      },
      VOICE
    );
    actor.farArm();
    actor.torso();
    actor.head();
    actor.nearArm();
    bar(pen, 'stand', { x: 176, y: 236 }, { x: 176, y: 470 }, 5, PALE);
    pen.ribbon('mic', [{ x: 180, y: 232 }, { x: 196, y: 162 }], (along) => mix(14, 25, along), (along) => (along < 0.36 ? PALE : Math.floor(along * 15) % 2 === 0 ? PAPER : PALE), {}, { pieces: 6, fine: 1.2 });
    // What should be sound falls to the ground before it gets there.
    pen.specks('dust', 44, (index) => {
      const life = (t * 0.7 + hashed(index)) % 1;
      const out = says * Math.sin(life * Math.PI);
      return { x: actor.headAt.x - 66 - life * (34 + hashed(index + 0.3) * 50), y: actor.headAt.y + 46 + life * life * 150, size: 2.3 * out, ink: 'pale' };
    });
  }
};
// ---------- The easy part has a button ----------

const pressing: Scene = {
  lasts: 4.4,
  told: 2.8,
  best: 1.2,
  heard: [cue(1.78, 'press')],
  draw(pen, t) {
    const size = 1.5;
    const click = 1.78;
    // It was going to be quick. The finger stops just over it.
    const comes = settle(t, 0, 0.5, 0.5);
    const doubts = ease(t, 0.5, 0.75) * (1 - ease(t, click - 0.14, click));
    const down = ease(t, click - 0.12, click);
    const rises = ease(t, click + 0.3, click + 0.9);
    const press = down * (1 - ease(t, click + 0.16, click + 0.36));
    const shakes = sway(t, 8.5) * 1.6 * doubts;
    const looksAway = ease(t, 1.15, 1.5) * (1 - ease(t, 2.35, 2.75));
    const button: Point = { x: 236, y: 372 };
    const lit = ease(t, click, click + 0.12) * (1 - 0.5 * ease(t, click + 0.6, click + 1.6));
    pen.veil({ at: { x: 330, y: 206 }, wide: 420, tall: 262, soft: 0.3 });
    pen.light({ at: { x: button.x + 10, y: button.y - 40 }, reach: mix(170, 330, lit), near: 0.55, rest: mix(0.34, 0.3, lit), ink: 'paper' });
    pen.ribbon('table', [{ x: 30, y: 412 }, { x: 640, y: 412 }], 9, PALE, {}, { pieces: 6 });
    pen.ribbon('button.top', [{ x: button.x - 36, y: button.y + press * 15 }, { x: button.x + 36, y: button.y + press * 15 }], 21, press > 0.4 || lit > 0.4 ? { lit: 'canary', base: 'orange', shade: 'red', gain: 1.25, least: 0.4 } : { lit: 'orange', base: 'red', shade: 'red', least: 0.4 }, {}, { pieces: 5 });
    pen.ribbon('button.base', [{ x: button.x - 62, y: 394 }, { x: button.x + 62, y: 394 }], 12, PAPER, {}, { pieces: 4 });
    const tipTo: Point = { x: button.x + 6 + shakes, y: mix(mix(150, button.y - 44, comes), button.y - 22 + press * 15, down) - rises * 92 };
    const him = body(
      pen,
      'him',
      {
        at: { x: 512, y: 446 },
        size,
        turn: -0.5,
        lean: mix(12, 5, looksAway),
        hunch: 0.18 + 0.12 * looksAway + breath(t) * 0.06,
        head: { turn: mix(-0.58, 0.34, looksAway), nod: mix(12, 2, looksAway), tilt: mix(-4, 7, looksAway) },
        face: {
          eyes: looksAway > 0.5 ? [t > click + 0.32 ? 0.62 : 0.06, 0.06] : blink(t, 4),
          look: { x: mix(-0.8, -0.9, looksAway), y: mix(0.6, 0.3, looksAway) },
          brow: mix(0, -0.9, ease(t, 0.55, 1.1)),
          raise: 0.4 * doubts,
          smile: mix(0.3, -0.5, ease(t, 0.5, 1))
        },
        near: { x: 470, y: 402, bend: { x: 1, y: 0.3 } },
        far: { x: tipTo.x + 88, y: tipTo.y - 24, bend: { x: 0.2, y: 1 } }
      },
      HIM
    );
    him.torso();
    him.head();
    him.nearArm();
    const wrist = him.far.hand;
    hand(
      pen,
      'finger',
      { at: wrist, turn: (Math.atan2(tipTo.y - wrist.y, tipTo.x - wrist.x) * 180) / Math.PI - 6, size: 1.04, curl: [0.1, 0.7, 0.84, 0.9], thumb: 0.2, flip: true, spread: 0.6, arm: [him.far.shoulder, him.far.elbow] },
      { lit: 'paper', base: 'paper', shade: 'orange', gain: 1.25, least: 0.38 },
      {},
      PALE
    );
    // That easy: something finished jumps out of it.
    const out = clamp((t - click) / 1.1);
    glint(pen, 'made', { x: button.x - 20 - Math.sin(out * 2.4) * 34, y: button.y - 30 - thrown(out, 0, 1) * 214 }, out > 0 ? mix(2.5, 1.2, out) : 0, 'canary', t * 90);
    ring(pen, 'click-a', { x: button.x, y: button.y - 6 }, clamp((t - click) / 0.8), 190, 'canary', 52);
    ring(pen, 'click-b', { x: button.x, y: button.y - 6 }, clamp((t - click - 0.14) / 0.9), 260, 'paper', 52);
  }
};

// ---------- The armchair of whoever asks how much longer ----------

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
const GROUND = FLOOR + 6;

interface Turned {
  /** The front of it, or its back, and how much of that can be seen while it turns. */
  readonly isFront: boolean;
  readonly wide?: number;
  /** Where the floor is. It is as tall as it has to be for whoever sits there to be over everybody. */
  readonly ground?: number;
}
function armchair(pen: Pen, { x, y }: Point, size: number, { isFront, wide = 1, ground = GROUND }: Turned): void {
  bar(pen, 'post', { x, y: y + 110 * size }, { x, y: ground - 36 }, 9 * size, PALE);
  pen.ribbon('foot', [{ x: x - 80 * size, y: ground - 16 }, { x, y: ground - 36 }, { x: x + 80 * size, y: ground - 16 }], 7 * size, PALE, {}, { pieces: 9 });
  pen.form('front', CUSHIONED, { x, y, size: isFront ? size * Math.sqrt(wide) : 0.001, squash: wide });
  pen.form('back', THRONE, { x, y, size: isFront ? 0.001 : size * Math.sqrt(wide), squash: wide });
}
/** A place on it, from its middle. */
const onIt = ({ x, y }: Point, size: number) => (out: number, down: number): Point => ({ x: x + out * size, y: y + down * size });
/** How big he is for a chair of size 1, and where the picture of him on it is. */
const IN_IT = 0.78;
const HIS_CHAIR: Point = { x: 330, y: 206 };
/** Whoever sits there is all in front of the chair, and his legs in front of him. */
const drawSeated = (who: Body): void => {
  who.torso();
  who.head();
  who.legs();
  who.farArm();
  who.nearArm();
};

// ---------- The one who is just starting out: the ladder up to him has lost its first rungs ----------

const BEGINNER: Look = { ...BOY, hairCloth: ORANGE, shirt: PAPER, sleeve: 0.5, head: 1.14 };
const RUNGS = 8;
const RUNG_GAP = 44;
/** The lowest one that is left. */
const LAST_RUNG = 6;
const rungAt = (index: number): number => 372 - index * RUNG_GAP;
const HIGH_UP: Point = { x: 524, y: -60 };
/** First we look for who is at the foot of it. What happens there starts then. */
const STARTS = 0.6;
/** What was the easy part comes off, from the bottom up, and takes this long to fall. */
const goesAt = (index: number): number => 0.42 + index * 0.13;
const FALLS_IN = 0.7;
const rungLands = (index: number): number => STARTS + goesAt(index) + FALLS_IN * Math.sqrt((FLOOR + 4 - rungAt(index)) / (FLOOR + 30 - rungAt(index)));
const JUMPS = [
  { from: 1.42, until: 1.98, high: 52 },
  { from: 2.55, until: 3.17, high: 66 }
] as const;
const COMES: Going = { size: 0.84, gone: (t) => through(t - STARTS, [0, 0], [0.75, 142], [0.95, 146]) };

const climbing: Scene = {
  lasts: 5.6,
  told: 4.1,
  best: 2.3,
  heard: [
    ...cues(footfalls('walk', COMES, STARTS + 1), 'step', { level: 0.7, rate: 1.15 }),
    ...Array.from({ length: LAST_RUNG }, (_, index) => cue(rungLands(index), 'block', { take: 1 + (index % 2), level: 0.8, rate: 0.72 + index * 0.05 })),
    ...cues(JUMPS.map(({ until }) => STARTS + until), 'land', { level: 0.6, rate: 1.2 })
  ],
  draw(pen, t) {
    // It starts on him, where the picture before this one left him, and goes down to whoever is at the foot of all that.
    const down = ease(t, 0.4, 1.45);
    const chairSize = 0.78;
    pen.view({ at: { x: mix(HIGH_UP.x, 356, down), y: mix(HIGH_UP.y + 78, 138, down) }, zoom: mix(1.23, 0.76, down) });
    pen.light({ at: { x: 470, y: -120 }, reach: 560, near: 0.6, rest: 0.32 });
    floor(pen, 'floor', GROUND, 370, 270);
    const below = t - STARTS;
    const { size } = COMES;
    const comes = COMES.gone(t);
    const start = 184;
    const air = JUMPS.map(({ from: from0, until, high }) => Math.sin(clamp((below - from0) / (until - from0)) * Math.PI) * high);
    const up = Math.max(...air);
    const squat = Math.max(swell(below, 1.12, 1.36, 1.47), swell(below, 1.94, 2.04, 2.26), swell(below, 2.26, 2.49, 2.6), swell(below, 3.13, 3.24, 3.5));
    // The arms go up a little before the rest of the body, and that is what lifts it.
    const reaches = Math.max(...JUMPS.map(({ from: from0, until }) => ease(below, from0 - 0.08, from0 + 0.24) * (1 - ease(below, until - 0.16, until + 0.14))));
    const gives = ease(below, 3.4, 4);
    const [left, right] = [424, 506];
    const rail = (id: string, x: number): void => {
      bar(pen, `${id}.up`, { x, y: rungAt(LAST_RUNG) + 22 }, { x: x + 3, y: 2 }, 6.4, CANARY);
      bar(pen, `${id}.down`, { x, y: rungAt(LAST_RUNG) + 26 }, { x, y: FLOOR }, 6.4, CANARY, { blown: clamp((below - 0.45) / 1.05), wind: { x: 70, y: 210 } });
    };
    rail('left', left);
    rail('right', right);
    for (let index = 0; index < RUNGS; index += 1) {
      const y = rungAt(index);
      const drop = index < LAST_RUNG ? clamp((below - goesAt(index)) / FALLS_IN) : 0;
      const falls = drop * drop * (FLOOR + 30 - y);
      const turn = drop * (index % 2 === 0 ? 34 : -42);
      const middle: Point = { x: 466 + drop * (index % 2 === 0 ? 24 : -20), y: Math.min(FLOOR + 4, y + falls) };
      const half = { x: Math.cos((turn * Math.PI) / 180) * 38, y: Math.sin((turn * Math.PI) / 180) * 38 };
      bar(pen, `rung-${index}`, { x: middle.x - half.x, y: middle.y - half.y }, { x: middle.x + half.x, y: middle.y + half.y }, 5.4, PAPER, { blown: index < LAST_RUNG ? clamp((below - goesAt(index) - 0.42) / 0.75) : 0, wind: { x: 40, y: 40 } });
    }
    armchair(pen, HIGH_UP, chairSize, { isFront: true });
    // He looks over the arm of it.
    const peeks = settle(t, 0.05, 0.55, 0.5);
    const on = onIt(HIGH_UP, chairSize);
    const kicks = sway(t, 0.62) * 13 * (1 - peeks * 0.7);
    drawSeated(
      body(
        pen,
        'him',
        {
          at: on(-10 * peeks, 56),
          size: IN_IT * chairSize,
          turn: 0.05,
          lean: -17 * peeks,
          hunch: 0.3 + breath(t) * 0.06,
          head: { turn: -0.4 * peeks, nod: mix(4, 27, peeks), tilt: -9 * peeks },
          face: { eyes: Math.min(blink(t, 9), 1), look: { x: -0.7 * peeks, y: mix(0, 0.9, peeks) }, brow: -0.9, raise: 0.7, smile: through(below, [0, -0.3], [2, -0.3], [2.4, -0.8]) },
          near: { ...on(-84, 10), bend: { x: -1, y: 0.5 }, turn: 10 },
          far: { ...on(72, 12), bend: { x: 1, y: 0.5 }, turn: -10 },
          nearFoot: { ...on(-22 + kicks, 126 - Math.abs(kicks) * 0.3), bend: { x: -0.3, y: -1 } },
          farFoot: { ...on(18 + kicks * 0.8, 126 - Math.abs(kicks) * 0.3), bend: { x: 0.3, y: -1 } }
        },
        HIM
      )
    );
    const walk = walking(start + comes, comes, FLOOR, size, 1);
    const stands = ease(below, 0.8, 1);
    const x = start + comes + ease(below, 1.1, 1.4) * 34;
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
        hunch: 0.2 * squat + (0.32 + breath(t, 0.3) * 0.06) * gives,
        head: { turn: 0.48, nod: through(below, [0, -10], [1, -17], [1.4, -8], [1.7, -20], [2.2, -12], [2.8, -22], [3.4, -10], [4, 12], [4.6, 14]), tilt: walk.swing * 2 * (1 - stands) },
        face: {
          eyes: Math.min(blink(t, 2), 1),
          look: { x: 0.6, y: mix(-0.9, 0.6, gives) },
          brow: through(below, [0, 0], [0.7, 0], [1, -0.8], [1.3, 0.5], [1.9, 0.3], [2.5, 0.8], [3.3, -1]),
          raise: through(below, [0, 0.4], [0.9, 1], [1.3, 0.1], [3.3, 0.4]),
          smile: through(below, [0, 0.9], [0.5, 0.8], [0.95, -0.4], [2.4, -0.2], [3.4, -0.8]),
          mouth: 0.4 * swell(below, 0.7, 0.95, 1.3)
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
      const life = clamp((below - 2.84) / 0.6);
      if (life <= 0 || life >= 1) return null;
      return { ...from({ x: 440, y: 144 }, 200 + index * 14, 10 + thrown(life, 0, 1) * 34), size: 2.4 * (1 - life), ink: 'paper' };
    });
  }
};

// ---------- Who teaches them: whoever did is gone, and what he had in his hands has to go to somebody ----------

/** The old one is all there before he moves, and he is seen for a while before he goes. */
const GOES = WHOLE + 1.5;

const teaching: Scene = {
  lasts: 7.2,
  told: 3.5,
  best: 3.9,
  heard: [cue(0, 'fire'), cue(GOES + 0.55, 'match'), cue(3.6, 'fire', { level: 0.6 }), cue(5.5, 'fire', { level: 0.6 })],
  draw(pen, t) {
    const gives = settle(t, WHOLE, WHOLE + 0.55, 0.6);
    const leaves = clamp((t - GOES) / 1.2);
    const drifts = ease(t, GOES + 0.55, GOES + 1.7);
    const hides = ease(t, 5, 5.7);
    const hisHand: Point = { x: 196, y: 298 };
    const offered: Point = { x: mix(424, 454, gives), y: mix(262, 246, gives) };
    // It crosses over the place where somebody was.
    const flame: Point = {
      x: mix(offered.x, hisHand.x + 12, drifts),
      y: mix(offered.y, hisHand.y - 40, drifts) - Math.sin(drifts * Math.PI) * 34 + sway(t, 0.32) * 3 * drifts
    };
    pen.light({ at: { x: flame.x, y: flame.y - 14 }, reach: 230, near: 0.5, rest: 0.2, ink: 'canary', dim: 'pale' });
    floor(pen, 'floor', GROUND, 330, 310);
    // Whoever is next in line, with something to light.
    const small = 0.86;
    const kidLegs = standing(566, FLOOR, small, 14, -1);
    const sees = ease(t, GOES + 0.3, GOES + 0.7);
    const follows = ease(t, GOES + 0.9, GOES + 1.6);
    const wick: Point = { x: 506, y: 262 + sees * 3 };
    const kid = body(
      pen,
      'kid',
      {
        ...kidLegs,
        size: small,
        turn: -0.46,
        lean: mix(9, 2, sees),
        head: { turn: -0.5, nod: mix(-8, 3, follows) },
        face: { eyes: blink(t, 2), look: { x: -0.8, y: mix(-0.5, 0.1, follows) }, brow: -0.7 * sees, raise: mix(0.5, 0.8, sees), smile: mix(0.9, -0.4, sees), mouth: 0.3 * swell(t, GOES + 0.2, GOES + 0.5, GOES + 1) },
        near: { x: 526, y: kidLegs.at.y - 24, bend: { x: 0.4, y: 1 } },
        far: { x: wick.x + 2, y: wick.y + 22, bend: { x: 0.2, y: 1 } }
      },
      BEGINNER
    );
    kid.legs();
    pen.ribbon('bag', [{ x: kid.neck.x + 22, y: kid.neck.y + 14 }, { x: kidLegs.at.x + 24, y: kidLegs.at.y - 8 }], (along) => mix(13, 18, along), RED, {}, { pieces: 5 });
    kid.torso();
    kid.head();
    pen.ribbon('candle', [{ x: wick.x, y: wick.y + 26 }, { x: wick.x, y: wick.y }], 5, PAPER, {}, { cut: true, pieces: 3, fine: 1.4 });
    pen.line('wick', [{ x: wick.x, y: wick.y - 2 }, { x: wick.x - 2, y: wick.y - 9 }], { ink: 'over', size: 2, apart: 3.2 });
    kid.farArm();
    kid.nearArm();
    const oldSize = 1.16;
    const oldLegs = standing(344, FLOOR, oldSize, 17);
    const old = body(
      pen,
      'old',
      {
        ...oldLegs,
        at: { x: oldLegs.at.x + gives * 9, y: oldLegs.at.y + 4 },
        size: oldSize,
        turn: 0.5,
        lean: mix(6, 12, gives),
        hunch: 0.46,
        head: { turn: 0.54, nod: mix(10, -2, gives) },
        face: { eyes: blink(t, 4), look: { x: 0.7, y: 0 }, brow: -0.4, raise: 0.6, smile: 0.8 },
        near: { x: offered.x - 24, y: offered.y + 18, bend: { x: -0.2, y: 1 }, turn: -14 },
        far: { x: offered.x - 4, y: offered.y + 20, bend: { x: 0.2, y: 1 }, turn: -14 }
      },
      { ...MASTER, beard: true },
      { blown: leaves, wind: { x: 60, y: -230 }, loose: 1.4 * leaves }
    );
    old.legs();
    old.torso();
    old.head();
    old.farArm();
    old.nearArm();
    // He was only looking.
    const size = 1.2;
    const legs = standing(118, FLOOR, size, 18);
    const lit = ease(drifts, 0.55, 1);
    const him = body(
      pen,
      'him',
      {
        ...legs,
        at: { x: legs.at.x - hides * 9, y: legs.at.y },
        size,
        turn: 0.46,
        lean: mix(3, -5, lit) - hides * 4,
        head: { turn: through(t, [0, 0.5], [4.1, 0.5], [4.7, 0.2], [5.5, 0.2]), nod: mix(-4, 13, lit) - hides * 9 },
        face: { eyes: blink(t, 5), look: { x: mix(0.8, 0.7, lit), y: mix(-0.1, 0.8, lit) * (1 - hides) }, brow: mix(-0.2, -0.9, lit), raise: mix(0.2, 1, lit), smile: mix(0.1, -0.4, lit) },
        near: { x: legs.at.x - 40, y: legs.at.y - 2 },
        far: { x: mix(hisHand.x, legs.at.x + 38, hides), y: mix(hisHand.y, legs.at.y + 2, hides), bend: { x: 0, y: 1 }, turn: -20 * (1 - hides) }
      },
      HIM
    );
    him.all();
    // It is its own light: white inside, whatever it does to the rest.
    pen.light({ at: { x: 0, y: -1 }, near: 0.9, rest: 0.9 });
    const lean = sway(t, 0.9) * 4 + Math.sin(drifts * Math.PI) * 15;
    const high = 74 * (1 + 0.08 * sway(t, 3.1) + 0.05 * sway(t, 5.3));
    pen.ribbon(
      'flame',
      [{ x: flame.x, y: flame.y + 6 }, { x: flame.x + lean * 0.3, y: flame.y - high * 0.42 }, { x: flame.x + lean, y: flame.y - high }],
      (along) => through(along, [0, 6], [0.12, 13], [0.26, 16], [0.42, 14], [0.62, 8.4], [0.82, 3.6], [1, 0.6]),
      (along, across) => (along > 0.1 && along < 0.5 && Math.abs(across) < 0.5 ? flat('paper', 1) : along < 0.14 ? flat('orange', 1) : flat('canary', 1)),
      {},
      { pieces: 14, fine: 1.5 }
    );
    pen.specks('embers', 26, (index) => {
      const goes = (t * 0.5 + index / 26) % 1;
      return { x: flame.x + Math.sin(goes * 7 + index) * (6 + goes * 20) + Math.sin(drifts * Math.PI) * goes * 46, y: flame.y - 26 - goes * 104, size: 2.2 * (1 - goes), ink: 'canary' };
    });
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

const DOUBLES = 1.36;
/** From that moment on, twice as fast. */
const RUNS: Going = {
  size: 0.98,
  gone(t) {
    const slow = 236;
    const faster = Math.max(0, t - DOUBLES);
    return t * slow + faster * slow * ease(faster, 0, 0.5) * 0.98;
  }
};

const running: Scene = {
  lasts: 7,
  told: 2.5,
  best: 2.6,
  heard: [...cues(footfalls('run', RUNS, 7), 'shoe'), cue(DOUBLES, 'whoosh', { take: 3 })],
  draw(pen, t) {
    const { size } = RUNS;
    const gone = RUNS.gone(t);
    const pushes = ease(t, DOUBLES, DOUBLES + 0.4);
    const late = ease(t, DOUBLES, 4);
    const turn = gone / RIM;
    const jolt = swell(t, DOUBLES - 0.02, DOUBLES + 0.07, DOUBLES + 0.42);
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
    const pops = settle(t, DOUBLES, DOUBLES + 0.3, 2.4);
    word(pen, 'twice', 'x2', { x: 90 - pops * 8, y: 66 }, 40 * Math.max(0.01, pops), 'canary', t < DOUBLES ? 0 : 1, 0.12);
    ring(pen, 'faster', { x: 112, y: 46 }, clamp((t - DOUBLES) / 0.8), 120, 'canary', 40);
  }
};

// ---------- Then who decided it? There is a bigger one over his, and it does not turn ----------

const unseen: Scene = {
  lasts: 4.8,
  told: 1.8,
  best: 1.4,
  draw(pen, t) {
    const chairSize = 1.34;
    const chair: Point = { x: 404, y: 132 };
    const looks = ease(t, 0, 1.4);
    pen.view({ at: { x: mix(250, 336, looks), y: mix(290, 172, looks) }, zoom: mix(1.2, 0.84, looks) });
    pen.light({ at: { x: 200, y: 470 }, reach: 520, near: 0.6, rest: 0.34 });
    floor(pen, 'floor', GROUND, 330, 300);
    // While nobody can see who it is, everything trembles around it.
    pen.specks('threat', 200, (index) => {
      const wave = index % 4;
      const life = (t * 0.42 + wave / 4) % 1;
      const place = from({ x: chair.x, y: chair.y + 60 }, 176 + (Math.floor(index / 4) / 49) * 188, 214 + life * 210);
      return { ...place, size: 4.6 * Math.sin(Math.PI * clamp(life * 0.92 + 0.08)), ink: wave % 2 === 0 ? 'red' : 'orange' };
    });
    armchair(pen, chair, chairSize, { isFront: false });
    // He asks, and waits.
    const size = 0.74;
    const legs = standing(122, FLOOR, size, 14);
    const calls = swell(t, 0.35, 0.65, 1.35);
    const waits = ease(t, 2.4, 3);
    body(
      pen,
      'him',
      {
        ...legs,
        at: { x: legs.at.x + calls * 5, y: legs.at.y - calls * 5 },
        size,
        turn: 0.52,
        lean: mix(-7, -2, waits) + calls * 9,
        head: { turn: 0.56, nod: mix(-24, -12, waits) - calls * 4, tilt: -3 },
        face: { eyes: blink(t, 6), look: { x: 0.6, y: mix(-0.9, -0.5, waits) }, brow: -0.7, raise: 0.8, smile: mix(-0.2, -0.6, waits), mouth: calls },
        near: { x: legs.at.x - 26, y: legs.at.y + 2 },
        far: { x: mix(legs.at.x + 30, legs.at.x + 46, calls), y: mix(legs.at.y + 2, legs.at.y - 88, calls), bend: { x: 0.5, y: 1 }, turn: -30 * calls }
      },
      HIM
    ).all();
  }
};

// ---------- Whoever is asked, it was the one next to them ----------

const ROW: readonly { readonly id: string; readonly look: Look; readonly size: number }[] = [
  { id: 'one', look: MANAGER, size: 0.98 },
  { id: 'two', look: { hair: 'bun', hairCloth: DARK, shirt: RED, legs: SKIN, shoes: ORANGE, sleeve: 0.86, skirt: 1 }, size: 0.9 },
  { id: 'three', look: { hair: 'old', hairCloth: DARK, shirt: ORANGE, legs: DARK, shoes: PAPER, sleeve: 0.86 }, size: 1 },
  { id: 'four', look: { ...HER, hairCloth: DARK, shirt: PAPER }, size: 0.92 },
  { id: 'five', look: { hair: 'short', hairCloth: ORANGE, shirt: { lit: 'paper', base: 'canary', shade: 'orange', least: 0.3 }, legs: DARK, shoes: PAPER, sleeve: 0.44 }, size: 0.96 }
];
const ROW_GAP = 128;

const blaming: Scene = {
  lasts: 5,
  told: 2.4,
  best: 2.4,
  heard: cues([0.2, 0.5, 0.8, 1.1, 2.1], 'whoosh'),
  draw(pen, t) {
    pen.light({ at: { x: -0.4, y: -0.85 }, near: 0.6, rest: 0.32 });
    floor(pen, 'floor', GROUND, 330, 330);
    const last = ROW.length - 1;
    const blames = (index: number): number => 0.2 + index * 0.3;
    // From the last one to the first, so every finger is over whoever it points at.
    for (let index = last; index >= 0; index -= 1) {
      const one = ROW[index];
      if (one === undefined) continue;
      const { id, look, size } = one;
      const isLast = index === last;
      const x = 330 + (index - last / 2) * ROW_GAP;
      const legs = standing(x, FLOOR, size, 15);
      // Somebody's finger gets there: a start, and who, me?
      const starts = index === 0 ? 0 : swell(t, blames(index) - 0.12, blames(index) + 0.02, blames(index) + 0.36);
      const points = isLast ? 0 : settle(t, blames(index), blames(index) + 0.26, 0.9);
      // The last one looks for somebody to his side, finds nobody, and points back.
      const seeks = isLast ? ease(t, 1.6, 1.85) : 0;
      const back = isLast ? settle(t, 2.05, 2.34, 0.9) : 0;
      const answers = index === last - 1 ? ease(t, 2.4, 2.7) : 0;
      const jab = Math.max(0, sway(t, 1.7, index * 0.23)) * 5 * points;
      const arm = (side: 1 | -1, much: number): Point => ({ x: mix(x + side * 30 * size, x + side * (106 * size + jab), much), y: mix(legs.at.y + 2, legs.at.y - 57 * size, much) });
      body(
        pen,
        id,
        {
          ...legs,
          at: { x: legs.at.x - points * 4 + back * 4, y: legs.at.y - starts * 7 },
          size,
          turn: 0.16,
          lean: -4 * points + 5 * back,
          head: {
            turn: isLast ? through(t, [0, 0.1], [1.4, 0.1], [1.6, -0.5], [1.75, -0.4], [2, 0.6], [2.1, 0.6], [2.35, -0.55]) : mix(mix(0.1, -0.5, starts), mix(0.5, -0.55, answers), points),
            nod: -4 * points - starts * 5,
            tilt: isLast ? -5 * back : 4 * points
          },
          face: {
            eyes: Math.max(blink(t, index + 2), starts),
            look: { x: isLast ? through(t, [0, 0], [1.4, 0], [1.6, -0.8], [2, 0.8], [2.35, -0.8]) : mix(-0.8 * starts, mix(0.8, -0.8, answers), points), y: 0 },
            brow: -0.8 * Math.max(points, back, starts),
            raise: Math.max(starts, seeks, 0.5 * points),
            smile: mix(0.1, -0.5, Math.max(points, back)),
            mouth: 0.4 * Math.max(starts, 0.6 * Math.max(0, sway(t, 2.6, index * 0.3)) * Math.max(points, back))
          },
          near: isLast ? { ...arm(-1, back), bend: { x: 0, y: 1 } } : { x: x - 30 * size, y: legs.at.y + 2 },
          far: isLast ? { x: x + 30 * size, y: legs.at.y + 2 } : { ...arm(1, points), bend: { x: 0, y: 1 } }
        },
        look
      ).all();
    }
  }
};

// ---------- Whoever talks like that has a chair like that ----------

/** His fingers on the arm of it, over and over, until he sees where he is. */
const DRUMS = 0.86;

const throned: Scene = {
  lasts: 7,
  told: 4.9,
  best: 4.9,
  heard: [...cues(every(DRUMS, 0, 2.7), 'fingers'), cue(2.9, 'creak', { take: 0 }), cue(3.85, 'lamp', { take: 1 })],
  // As if somebody had turned the light on. It comes out of the chair, and he sees where he is.
  dawns: { at: 3.85, seconds: 1.25, from: { x: 330, y: 200 } },
  draw(pen, t) {
    // From behind, and somebody's fingers on it. It turns once he has said who used to sit there.
    const turns = ease(t, 2.9, 3.9);
    const isFront = turns > 0.5;
    const wide = Math.max(0.07, Math.abs(Math.cos(turns * Math.PI)));
    const sees = ease(t, 4, 4.5);
    const drums = t % DRUMS;
    const drum = Math.max(0, Math.sin(clamp(drums / 0.42) * Math.PI * 3)) * 7 * (1 - ease(t, 2.6, 2.9));
    pen.view({ at: { x: 330, y: 214 }, zoom: mix(1.02, 1.16, ease(t, 3.4, 6.4)) });
    pen.light({ at: { x: 330, y: isFront ? -40 : 420 }, reach: 430, near: 0.6, rest: 0.34 });
    floor(pen, 'floor', GROUND, 330, 240);
    armchair(pen, HIS_CHAIR, 1, { isFront, wide });
    // All there is to see of him from there: two elbows, and what his fingers do.
    const isBehind = 1 - ease(t, 2.75, 2.95);
    for (const side of [-1, 1]) pen.ribbon(`elbow-${side}`, [{ x: 330 + side * 92, y: 219 - drum * 0.2 }, { x: 330 + side * 113, y: 206 - drum * 0.3 }], 13, HIM.shirt, { shown: isBehind }, { pieces: 4 });
    pen.specks('drums', 24, (index) => {
      const side = index % 2 === 0 ? -1 : 1;
      const life = clamp((drums - 0.06 * (index % 3)) / 0.6);
      return life <= 0 || life >= 1 || isBehind < 0.5 ? null : { x: 330 + side * (128 + life * (10 + index)), y: 196 - (index % 5) * 9 * life, size: 3 * (1 - life), ink: 'canary' };
    });
    const shown = isFront ? clamp((wide - 0.3) / 0.6) : 0;
    const settles = settle(t, 3.9, 4.3, 1.3);
    const legSwing = sway(t, 0.8) * 5 * (1 - sees);
    const on = onIt(HIS_CHAIR, 1);
    drawSeated(
      body(
        pen,
        'him',
        {
          at: on(0, 56),
          size: IN_IT * mix(0.94, 1, shown),
          turn: 0.05,
          hunch: 0.1 + 0.34 * sees,
          // He looks at one arm of the chair, at the other, and then at whoever is watching.
          head: { turn: through(t, [3.9, 0], [4.25, -0.34], [4.6, 0.34], [5, 0], [7, 0]), nod: through(t, [3.9, -4], [4.3, 14], [4.7, 14], [5.1, 2], [7, 6]) },
          face: { eyes: Math.min(blink(t, 9), 1), look: { x: through(t, [3.9, 0], [4.2, -0.9], [4.6, 0.9], [5, 0]), y: through(t, [3.9, 0], [4.3, 0.8], [4.6, 0.8], [5, 0]) }, brow: mix(0.6, -1, sees), raise: 0.4 + 0.6 * settles * sees, smile: mix(-0.1, -0.7, sees) },
          near: { ...on(-72, 12), bend: { x: -1, y: 0.5 }, turn: 10 },
          far: { ...on(72, 12), bend: { x: 1, y: 0.5 }, turn: -10 },
          nearFoot: { ...on(-19 + legSwing, 128), bend: { x: -0.3, y: -1 } },
          farFoot: { ...on(19 - legSwing, 128), bend: { x: 0.3, y: -1 } }
        },
        HIM,
        { shown: shown > 0.5 ? 1 : 0 }
      )
    );
  }
};

// ---------- And his feet do not get to the floor ----------

const dangling: Scene = {
  lasts: 5.2,
  told: 1.9,
  best: 1.4,
  heard: [cue(2.4, 'creak', { take: 1, level: 0.7 }), cue(3.5, 'creak', { take: 3, level: 0.5 })],
  draw(pen, t) {
    // He lets himself down as far as his arms go, and there is still a lot of chair left.
    const down = ease(t, 0, 0.95);
    const ground = mix(GROUND, GROUND + 92, down);
    pen.view({ at: { x: 330, y: mix(214, 306, down) }, zoom: mix(1.16, 0.96, down) });
    pen.light({ at: { x: 330, y: -40 }, reach: mix(430, 620, down), near: 0.6, rest: 0.34 });
    floor(pen, 'floor', ground, 330, 260);
    armchair(pen, HIS_CHAIR, 1, { isFront: true, ground });
    const tries = settle(t, 0.42, 1.02, 0.5) * (1 - ease(t, 1.9, 2.35));
    const quivers = sway(t, 6) * 1.6 * ease(t, 0.95, 1.1) * (1 - ease(t, 1.75, 1.95));
    const swings = ease(t, 2.4, 3);
    const kick = (late: number): number => sway(t, 0.62, late) * 14 * swings;
    const on = onIt(HIS_CHAIR, 1);
    const foot = (side: 1 | -1): Point & { readonly turn: number; readonly bend: Point } => {
      const isTrying = side > 0 ? 1 : 0;
      const kicks = kick(side > 0 ? 0.42 : 0);
      const place = on(side * 19 + kicks + side * tries * 2, 128 + tries * mix(8, 46, isTrying) + quivers * isTrying - Math.abs(kicks) * 0.35);
      return { ...place, turn: tries * mix(20, 74, isTrying) - kicks * 1.2, bend: { x: side * 0.3, y: -1 } };
    };
    drawSeated(
      body(
        pen,
        'him',
        {
          at: on(tries * 4, 56 + tries * 30),
          size: IN_IT,
          turn: 0.05,
          lean: 3 * tries,
          hunch: 0.44 - 0.2 * tries,
          head: { turn: through(t, [0, 0], [0.4, 0.14], [1.9, 0.14], [2.6, 0]), nod: through(t, [0, 6], [0.4, 25], [1.9, 22], [2.6, 3]), tilt: 6 * tries },
          face: {
            eyes: Math.min(blink(t, 9), 1),
            look: { x: 0.2 * tries, y: through(t, [0, 0], [0.35, 0.9], [1.9, 0.9], [2.5, 0]) },
            brow: through(t, [0, -1], [0.6, 0.4], [1.8, 0.4], [2.4, -1]),
            raise: through(t, [0, 1], [0.6, 0.2], [1.8, 0.2], [2.5, 0.7]),
            smile: through(t, [0, -0.7], [0.6, -0.2], [1.8, -0.2], [2.5, -0.6]),
            tongue: ease(tries, 0.5, 0.9)
          },
          near: { ...on(-74, 12), bend: { x: -1, y: 0.5 }, turn: 10 },
          far: { ...on(74, 12), bend: { x: 1, y: 0.5 }, turn: -10 },
          nearFoot: foot(-1),
          farFoot: foot(1)
        },
        HIM
      )
    );
  }
};

// ---------- What he answered right away the first time ----------

/** The last second of the silence, counted from when she is done asking (content/galaxy-talk.ts). */
const LOOKS_DOWN = 5.95;

const speechless: Scene = {
  lasts: 5,
  told: 4.2,
  best: 4.2,
  draw(pen, t, calm = 0) {
    pen.view({ at: { x: 330, y: 306 }, zoom: 0.96 });
    pen.light({ at: { x: 330, y: -40 }, reach: 620, near: 0.6, rest: 0.34 });
    floor(pen, 'floor', GROUND + 92, 330, 260);
    armchair(pen, HIS_CHAIR, 1, { isFront: true, ground: GROUND + 92 });
    // He sits up and stands his chest out like that time. His mouth opens twice, and there is nothing in it.
    const goes = ease(t, 3.4, 4.2);
    const proud = settle(t, 0.75, 1.3, 1.6) * (1 - goes);
    // He stays like that, looking at whoever asked. Only at the very end he looks away.
    const looksDown = ease(calm, LOOKS_DOWN, LOOKS_DOWN + 0.6);
    const on = onIt(HIS_CHAIR, 1);
    const hips = on(0, mix(56, 50, proud));
    const hand = (side: 1 | -1): Point => {
      const arm = on(side * 74, 12);
      return { x: mix(arm.x, hips.x + side * 45 * IN_IT, proud), y: mix(arm.y, hips.y - 14 * IN_IT, proud) };
    };
    // His feet swing less and less, until they do not.
    const kick = (late: number): number => sway(t, 0.62, late) * 9 * (1 - proud) * ease(t, 0, 0.5) * mix(1, 0.12, ease(calm, 0.6, 5));
    const foot = (side: 1 | -1): Point & { readonly turn: number; readonly bend: Point } => {
      const kicks = kick(side > 0 ? 0.42 : 0);
      return { ...on(side * 19 + kicks, 128 - Math.abs(kicks) * 0.35), turn: -kicks * 1.2, bend: { x: side * 0.3, y: -1 } };
    };
    drawSeated(
      body(
        pen,
        'him',
        {
          at: hips,
          size: IN_IT,
          turn: 0.05,
          lean: -3 * proud,
          hunch: mix(mix(0.44, 0.62, goes), 0, proud) + breath(t, 0.22) * 0.04 * goes,
          head: { turn: through(t, [0, 0], [0.7, 0.12], [3.3, 0.08], [4.3, 0]) - 0.3 * looksDown, nod: mix(mix(3, 6, goes), -8, proud) + 15 * looksDown, tilt: -5 * looksDown },
          face: {
            eyes: Math.min(blink(t, 9), 1),
            look: { x: -0.7 * looksDown, y: through(t, [0, 0], [0.5, -0.7], [1.4, -0.3], [2.7, -0.3], [3, 0.2], [4.2, 0.05]) + 0.85 * looksDown },
            brow: through(t, [0, -0.6], [0.8, 0], [2.3, 0], [2.9, -0.8], [3.8, -1]),
            raise: through(t, [0, 0.6], [1.2, 0.5], [2.6, 0.8], [4, 0.5]),
            smile: through(t, [0, -0.4], [0.7, 0], [1.3, 0.8], [2.3, 0.5], [3, -0.2], [4, -0.7]),
            mouth: through(t, [0, 0], [1.8, 0], [2.05, 0.75], [2.4, 0.65], [2.6, 0], [2.8, 0], [3, 0.5], [3.25, 0.4], [3.5, 0])
          },
          near: { ...hand(-1), bend: { x: -1, y: mix(0.5, 0.1, proud) }, turn: mix(10, 60, proud) },
          far: { ...hand(1), bend: { x: 1, y: mix(0.5, 0.1, proud) }, turn: mix(-10, -60, proud) },
          nearFoot: foot(-1),
          farFoot: foot(1)
        },
        HIM
      )
    );
  }
};

export const DUSK = { studio, mouthing, taking, pressing, throned, dangling, speechless, climbing, teaching, running, unseen, blaming };
