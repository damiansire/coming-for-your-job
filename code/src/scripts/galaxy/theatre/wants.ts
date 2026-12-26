// What he wants, once he has said what he is afraid of. It is why he needs to work, so it is the warmest part of the talk.

import type { Point } from '../shapes';
import { blink, body, BOY, breath, DARK, GIRL, HER, HIM, MOM, ORANGE, PALE, PAPER, type Look } from './cast';
import { floor, FLOOR } from './desk';
import { standing, walking } from './gait';
import { cue, cues } from './heard';
import type { Cloth, Form, Pattern, Scene } from './pen';
import { bar, box, steam } from './props';
import { CROWN, rays, SUN } from './things';
import { clamp, ease, hashed, mix, settle, sway, swell, through } from './time';

// ---------- A home where nothing is missing: the pot in the middle, and everybody around it ----------

const METAL: Cloth = { lit: 'paper', base: 'pale', shade: 'pale', least: 0.3 };
const POT: Form = {
  box: { left: -58, top: -44, width: 116, height: 48 },
  pieces: [
    { d: `${box(-56, -30, 112, 9, 4)}`, cloth: METAL, round: 4 },
    { d: 'M-42 -40 H42 V-14 Q42 2 26 2 H-26 Q-42 2 -42 -14Z', cloth: ORANGE, round: 16 },
    { d: 'M-45 -40 A45 6 0 1 0 45 -40 A45 6 0 1 0 -45 -40Z', cloth: { lit: 'canary', base: 'canary', shade: 'canary', flat: 0.7 }, round: 0 }
  ]
};
export const TABLECLOTH: Pattern = (along, across) => ((Math.floor(along * 20) + Math.floor((across + 1) * 1.6)) % 2 === 0 ? { lit: 'paper', base: 'paper', shade: 'pale', flat: 0.62 } : { lit: 'orange', base: 'orange', shade: 'orange', flat: 0.5 });
const TABLE = 300;
const withoutSkirt = ({ skirt: _, ...look }: Look): Look => look;
/** What is under the table does not show. */
const [SEATED_HER, SEATED_GIRL] = [withoutSkirt(HER), withoutSkirt(GIRL)];

const eating: Scene = {
  lasts: 4.6,
  told: 2.8,
  best: 1.35,
  heard: [...cues([1, 2.75], 'soup'), ...cues([1.5, 3.25], 'spoon')],
  draw(pen, t) {
    const lamp: Point = { x: 326 + sway(t, 0.16) * 4, y: 16 };
    pen.light({ at: { x: lamp.x, y: 96 }, reach: 330, near: 0.5, rest: 0.3, ink: 'paper' });
    // The ladle goes from the pot to one plate, and then to the other. They come to it by themselves.
    const pot: Point = { x: 322, y: TABLE - 2 };
    const boyPlate: Point = { x: through(t, [0, 176], [0.55, 222], [1.55, 222], [2, 172]), y: through(t, [0, 292], [0.55, 274], [1.55, 274], [2, 290]) };
    const girlPlate: Point = { x: through(t, [0, 470], [1.9, 470], [2.4, 420], [3.3, 420], [3.8, 468]), y: through(t, [0, 292], [1.9, 292], [2.4, 274], [3.3, 274], [3.8, 290]) };
    const ladleX = through(t, [0, 318], [0.45, 316], [1, 234], [1.45, 234], [1.95, 322], [2.2, 322], [2.75, 410], [3.2, 410], [3.7, 322]);
    const ladleY = through(t, [0, 252], [0.3, 262], [0.6, 224], [1, 236], [1.45, 242], [1.75, 230], [2.05, 262], [2.4, 224], [2.75, 236], [3.2, 242], [3.5, 230], [3.8, 252]);
    const pours = swell(t, 1, 1.18, 1.5) + swell(t, 2.75, 2.93, 3.25);
    const him = body(
      pen,
      'him',
      {
        at: { x: 318, y: 312 },
        size: 1.16,
        turn: 0.14,
        lean: through(t, [0, 0], [0.9, -7], [1.5, -7], [2.6, 7], [3.2, 7], [4, 0]),
        head: { turn: through(t, [0, 0], [0.7, -0.44], [1.6, -0.44], [2.4, 0.42], [3.3, 0.42], [4, 0.1]), tilt: sway(t, 0.3) * 2, nod: 9 },
        face: { eyes: blink(t, 1), look: { x: through(t, [0, 0], [0.7, -0.5], [1.6, -0.5], [2.4, 0.5], [3.3, 0.5]), y: 0.5 }, smile: 0.95, raise: 0.35 },
        near: { x: 262, y: 284, bend: { x: -1, y: 0.6 } },
        far: { x: ladleX + 10, y: ladleY - 26, bend: { x: 1, y: 0.7 }, turn: 20 }
      },
      HIM
    );
    // His mom, between his son and him.
    const mom = body(
      pen,
      'mom',
      {
        at: { x: 204, y: 280 },
        size: 0.94,
        turn: 0.2,
        head: { turn: through(t, [0, 0.42], [1.4, 0.42], [2, -0.24], [3.2, -0.24], [3.9, 0.4]), nod: through(t, [0, -2], [1.5, -2], [2.1, 5], [3.3, 4]), tilt: 6 + sway(t, 0.22) * 2 },
        face: { eyes: Math.min(blink(t, 2), 0.96), look: { x: through(t, [0, 0.6], [1.4, 0.6], [2, -0.6], [3.2, -0.6], [3.9, 0.6]), y: 0.1 }, smile: 1, raise: 0.4 }
      },
      MOM
    );
    mom.farArm();
    mom.torso();
    mom.head();
    mom.nearArm();
    him.torso();
    him.head();
    him.nearArm();
    const her = body(
      pen,
      'her',
      {
        at: { x: 590, y: 334 },
        size: 1,
        turn: -0.44,
        lean: 3,
        head: { turn: through(t, [0, -0.62], [1.6, -0.62], [2.2, -0.48], [3.4, -0.48], [3.9, -0.62]), tilt: -7 + sway(t, 0.25) * 2, nod: 2 },
        face: { eyes: Math.min(blink(t, 4), 0.94), look: { x: -0.7, y: 0 }, smile: 1, raise: 0.2 },
        near: { x: 604, y: 292, bend: { x: 1, y: 0.4 } },
        far: { x: 528, y: 288 + sway(t, 0.8) * 2, bend: { x: -0.2, y: 1 }, turn: 0 }
      },
      SEATED_HER
    );
    her.torso();
    her.head();
    // The two of them cannot wait.
    const hop = Math.max(0, sway(t, 1.7)) * ease(1 - clamp((t - 1.3) / 0.5), 0, 1);
    const boy = body(
      pen,
      'boy',
      {
        at: { x: 118, y: 334 - hop * 8 },
        size: 0.82,
        turn: 0.4,
        lean: through(t, [0, 0], [0.6, 9], [1.5, 9], [2, 14]),
        head: { turn: through(t, [0, 0.5], [1.5, 0.5], [2, 0.36]), nod: through(t, [0, -10], [1.5, -8], [2, 16], [3, 14]), tilt: sway(t, 0.8) * 3 },
        face: { eyes: through(t, [0, 1], [1.9, 1], [2.1, 0.1], [2.8, 0.1], [3, 1]), look: { x: 0.5, y: mix(-0.4, 0.6, ease(t, 1, 1.6)) }, smile: 1, raise: 0.8, mouth: 0.75 * (1 - ease(t, 1.7, 1.9)) },
        near: { x: boyPlate.x - 25, y: boyPlate.y, bend: { x: -1, y: 0.6 } },
        far: { x: boyPlate.x + 14, y: boyPlate.y - 3, bend: { x: 0.4, y: 1 } }
      },
      BOY
    );
    const cheer = Math.max(0, sway(t, 1.5, 0.4)) * (1 - ease(t, 2, 2.3));
    const reaches = ease(t, 1.9, 2.3);
    const girl = body(
      pen,
      'girl',
      {
        at: { x: 468, y: 334 - cheer * 9 },
        size: 0.76,
        turn: -0.36,
        lean: reaches * 8,
        head: { turn: -0.4, nod: through(t, [0, -6], [2.4, -10], [3.4, -6], [3.9, 10]), tilt: sway(t, 0.9, 0.3) * 4 },
        face: { eyes: blink(t, 6), look: { x: -0.5, y: 0 }, smile: 1, raise: 0.6, mouth: 0.7 * cheer + 0.55 * swell(t, 2.2, 2.6, 3.4) },
        near: { x: mix(508, girlPlate.x + 25, reaches), y: mix(214 - cheer * 14, girlPlate.y, reaches), bend: { x: 1, y: 0.4 } },
        far: { x: girlPlate.x - 14, y: girlPlate.y - 3, bend: { x: -0.4, y: 1 } }
      },
      SEATED_GIRL
    );
    boy.torso();
    boy.head();
    girl.torso();
    girl.head();
    pen.ribbon('cloth', [{ x: 66, y: 350 }, { x: 604, y: 350 }], 36, TABLECLOTH, {}, { cut: true, pieces: 6, fine: 0.8 });
    pen.ribbon('table', [{ x: 54, y: 306 }, { x: 616, y: 306 }], 10, PAPER, {}, { pieces: 6, fine: 0.9 });
    pen.form('pot', POT, { ...pot, size: 1.12 });
    pen.ribbon('plate-boy', [{ x: boyPlate.x - 27, y: boyPlate.y }, { x: boyPlate.x + 27, y: boyPlate.y }], 5, PAPER, {}, { pieces: 3 });
    pen.ribbon('plate-girl', [{ x: girlPlate.x - 27, y: girlPlate.y }, { x: girlPlate.x + 27, y: girlPlate.y }], 5, PAPER, {}, { pieces: 3 });
    boy.nearArm();
    boy.farArm();
    girl.farArm();
    girl.nearArm();
    her.farArm();
    her.nearArm();
    const bowl: Point = { x: ladleX, y: ladleY + 12 };
    pen.ribbon('ladle.arm', [{ x: ladleX + 8, y: ladleY - 24 }, { x: bowl.x, y: bowl.y - 6 }], 3, METAL, {}, { pieces: 3 });
    pen.ribbon('ladle.bowl', [{ x: bowl.x - 9, y: bowl.y }, { x: bowl.x + 9, y: bowl.y }], 8, METAL, {}, { pieces: 3 });
    him.farArm();
    pen.specks('soup', 14, (index) => {
      const life = (index / 14 + t * 2.4) % 1;
      const over = ladleX > 322 ? girlPlate : boyPlate;
      if (pours < 0.06) return null;
      return { x: over.x + (hashed(index) - 0.5) * 14, y: mix(bowl.y + 6, over.y - 3, life), size: 2.6 * pours, ink: 'canary' };
    });
    steam(pen, 'steam', { x: pot.x + 26, y: pot.y - 50 }, t, 1.05);
    bar(pen, 'lamp.cord', { x: 326, y: -126 }, { x: lamp.x, y: lamp.y - 26 }, 1.8, PALE);
    pen.ribbon('lamp.shade', [{ x: lamp.x, y: lamp.y - 24 }, { x: lamp.x, y: lamp.y + 14 }], (along) => mix(13, 54, along ** 0.8), { lit: 'paper', base: 'canary', shade: 'canary', flat: 0.76 }, {}, { cut: true, pieces: 5 });
    pen.specks('lamp.light', 90, (index) => {
      const along = hashed(index);
      const side = hashed(index + 0.5) < 0.5 ? -1 : 1;
      return { x: lamp.x + side * mix(30 + along * 40, 60 + along * 150, hashed(index + 0.8)), y: lamp.y + 20 + along * 88, size: 1.6 * (1 - along * 0.6), ink: 'canary' };
    });
  }
};

// ---------- To fall in love ----------

const couple: Scene = {
  lasts: 4.2,
  told: 2.4,
  best: 1.9,
  heard: [cue(0.95, 'heart'), cue(1.85, 'heart', { level: 0.7 })],
  draw(pen, t) {
    const near = settle(t, 0.05, 1.05, 0.8);
    const touch = ease(t, 0.9, 1.1);
    const shuts = ease(t, 1.05, 1.4);
    const together = breath(t, 0.24) * 2.4 * touch;
    const size = 1.84;
    pen.veil({ at: { x: 330, y: 196 }, wide: 372, tall: 262, soft: 0.36 });
    pen.light({ at: { x: 330, y: 150 }, reach: mix(170, 300, touch), near: 0.5, rest: 0.3, ink: 'paper' });
    const wide = mix(196, 108, near);
    const him = body(
      pen,
      'him',
      {
        at: { x: 330 - wide, y: 446 + together },
        size,
        turn: 0.66,
        lean: mix(0, 7, near),
        head: { turn: 0.8, tilt: mix(-3, 9, near), nod: mix(4, 9, touch), wind: 0.12 * sway(t, 0.4) },
        face: { eyes: Math.min(blink(t, 1), mix(1, 0.08, shuts)), look: { x: 0.9, y: 0 }, smile: mix(0.35, 0.85, touch), raise: mix(0.5, 0.1, shuts), brow: -0.3 },
        far: { x: mix(330, 392, ease(t, 0.7, 1.4)), y: mix(400, 258, ease(t, 0.7, 1.4)) + together, bend: { x: 0.2, y: 1 }, turn: -46 }
      },
      HIM
    );
    const her = body(
      pen,
      'her',
      {
        at: { x: 330 + wide, y: 452 + together },
        size: size * 0.97,
        turn: -0.66,
        lean: mix(0, 7, near),
        head: { turn: -0.8, tilt: mix(3, -9, near), nod: mix(-4, 2, touch), wind: 0.5 + 0.4 * sway(t, 0.33) },
        face: { eyes: Math.min(blink(t, 5), mix(1, 0.08, ease(t, 1.12, 1.5))), look: { x: -0.9, y: -0.1 }, smile: mix(0.5, 1, touch), raise: 0.2, brow: -0.2 }
      },
      HER
    );
    him.torso();
    her.torso();
    her.nearArm();
    him.head();
    her.head();
    him.nearArm();
    him.farArm();
    // Everything goes round them, like what goes round a galaxy.
    pen.specks('round', 150, (index) => {
      const roll = hashed(index);
      const far = mix(196, 326, hashed(index + 0.4));
      const angle = roll * Math.PI * 2 + t * mix(0.5, 0.26, hashed(index + 0.4));
      const place = { x: 330 + Math.cos(angle) * far, y: 190 + Math.sin(angle) * far * 0.62 };
      return { ...place, size: mix(1.2, 3.3, hashed(index + 0.7)) * ease(t, 0.7, 1.7) * (0.75 + 0.25 * sway(t, 0.7, roll)), ink: index % 3 === 0 ? 'paper' : index % 3 === 1 ? 'canary' : 'orange' };
    });
  }
};

// ---------- To watch them grow up: a bit more with every step ----------

const GROWS = [0.5, 1, 1.5, 2, 2.5] as const;
const grown = (t: number, late: number): number => GROWS.reduce((sum, at) => sum + settle(t, at + late, at + late + 0.32, 2.4) / GROWS.length, 0);
const PACE = 78;
/** How many turns the legs of somebody who is growing have given: the shorter they are, the more. */
function turnsOf(t: number, sizeAt: (at: number) => number): number {
  const slices = 40;
  let turns = 0;
  for (let slice = 0; slice < slices; slice += 1) turns += ((t / slices) * PACE) / (94 * sizeAt(((slice + 0.5) / slices) * t));
  return turns;
}

const family: Scene = {
  lasts: 4.4,
  told: 3.2,
  best: 1.9,
  heard: GROWS.map((at, index) => cue(at, 'note', { take: [0, 2, 3, 5, 7][index] ?? 0 })),
  draw(pen, t) {
    const size = 1.17;
    const x = 170 + t * PACE;
    const boySize = (at: number): number => mix(0.44, 1.13, grown(at, 0));
    const girlSize = (at: number): number => mix(0.42, 1.04, grown(at, 0.22));
    const [tall, small] = [boySize(t), girlSize(t)];
    const older = grown(t, 0.1);
    pen.light({ at: { x: 0.62, y: -0.7 }, near: 0.62, rest: 0.32 });
    // The sun goes down in front of them as the years go by.
    const sunset: Point = { x: 566, y: mix(96, 232, ease(t, 0, 4.4)) };
    pen.form('sun', SUN, { ...sunset, size: 1.16 });
    floor(pen, 'floor', FLOOR + 6, 330, 340);
    const walk = walking(x, t * PACE, FLOOR, size, 1);
    const kid = (at: number, one: number, sizeAt: (at: number) => number): ReturnType<typeof walking> => walking(at, turnsOf(t, sizeAt) * 94 * one, FLOOR, one, 1);
    const boyWalk = kid(x + mix(58, 94, older), tall, boySize);
    const girlWalk = kid(x - mix(58, 90, older), small, girlSize);
    const boyHand: Point = { x: x + mix(33, 46, older), y: mix(305, 296, older) + walk.swing * 2 };
    const girlHand: Point = { x: x - mix(33, 46, older), y: mix(306, 297, older) - walk.swing * 2 };
    // The years show in his hair.
    const look: Look = { ...HIM, hairCloth: { ...DARK, flecks: { ink: 'pale', share: 0.62 * ease(older, 0.25, 1), size: 0.52 } } };
    const girl = body(
      pen,
      'girl',
      {
        ...girlWalk,
        size: small,
        turn: 0.44,
        lean: 3,
        head: { turn: through(t, [0, 0.4], [1, 0.5], [2, 0.3], [3.2, 0.5]), nod: mix(-22, 2, older), tilt: girlWalk.swing * 2 },
        face: { eyes: blink(t, 5), look: { x: 0.5, y: mix(-0.6, 0, older) }, smile: 1, raise: 0.4 },
        near: { x: girlWalk.at.x - 18 * small - girlWalk.swing * 24 * small, y: girlWalk.at.y - 4 * small },
        far: { ...girlHand, bend: { x: 0.2, y: 1 } }
      },
      { ...GIRL, head: mix(1.26, 1, older) }
    );
    const boy = body(
      pen,
      'boy',
      {
        ...boyWalk,
        size: tall,
        turn: 0.44,
        lean: 3,
        head: { turn: through(t, [0, -0.3], [0.7, -0.3], [1.3, 0.5], [2.6, 0.5], [3.1, -0.4]), nod: mix(-24, 3, older), tilt: boyWalk.swing * 2 },
        face: { eyes: blink(t, 2), look: { x: through(t, [0, -0.6], [0.8, -0.6], [1.3, 0.4], [2.7, 0.4], [3.1, -0.7]), y: mix(-0.6, 0.1, older) }, smile: 0.95, raise: 0.3 },
        near: { ...boyHand, bend: { x: -0.3, y: 1 } },
        far: { x: boyWalk.at.x + 18 * tall + boyWalk.swing * 24 * tall, y: boyWalk.at.y - 4 * tall }
      },
      { ...BOY, head: mix(1.26, 1, older) }
    );
    const him = body(
      pen,
      'him',
      {
        ...walk,
        size,
        turn: 0.4,
        lean: 2,
        hunch: 0.08 + 0.1 * older,
        head: { turn: through(t, [0, 0.55], [1.1, 0.55], [1.6, -0.25], [2.3, -0.25], [2.9, 0.6]), nod: through(t, [0, 24], [1.2, 14], [2.2, 6], [3, -5]), tilt: walk.swing * 1.4 },
        face: { eyes: Math.min(blink(t, 3), 0.96), look: { x: through(t, [0, 0.6], [1.1, 0.6], [1.6, -0.6], [2.3, -0.6], [2.9, 0.6]), y: mix(0.6, -0.1, older) }, smile: 0.9, raise: 0.4, brow: -0.25 },
        near: { ...girlHand, bend: { x: -0.4, y: 1 } },
        far: { ...boyHand, bend: { x: 0.3, y: 1 } }
      },
      look
    );
    girl.all();
    him.farArm();
    him.legs();
    him.torso();
    him.head();
    him.nearArm();
    boy.all();
  }
};

// ---------- A Sunday picnic with them ----------

const CHECKS: Pattern = (along, across) => ((Math.floor(along * 9) + (across > 0 ? 1 : 0)) % 2 === 0 ? { lit: 'paper', base: 'paper', shade: 'paper', flat: 0.7 } : { lit: 'red', base: 'red', shade: 'red', flat: 0.6 });
const GRASS = 408;

const picnic: Scene = {
  lasts: 4.6,
  told: 2.2,
  best: 1.15,
  heard: [cue(0.3, 'laugh')],
  draw(pen, t) {
    // He pushes with his legs, and up goes the plane.
    const flies = 0.5 + 0.5 * sway(t, 0.52, -0.2);
    const lift = settle(t, 0.05, 0.6, 1) * mix(0.5, 1, flies);
    const sun: Point = { x: 84, y: 70 };
    pen.light({ at: { x: -0.55, y: -0.8 }, near: 0.62, rest: 0.34 });
    pen.form('sun', SUN, { ...sun, size: 0.98 });
    rays(pen, 'rays', sun, 54, 86, t);
    // The tree, with the wind in it.
    const wind = sway(t, 0.22);
    pen.ribbon('trunk', [{ x: 574, y: GRASS + 4 }, { x: 566, y: 320 }, { x: 572 + wind * 3, y: 232 }], (along) => mix(17, 10, along), ORANGE, {}, { pieces: 8 });
    pen.form('crown', CROWN, { x: 549 + wind * 5, y: 170, size: 1.2, turn: wind * 2 });
    pen.specks('grass', 150, (index) => {
      const x = (index / 150) * 660;
      const high = hashed(index) * 6;
      return { x: x + (high > 3 ? wind * 2 : 0), y: GRASS + 9 - high, size: 2.2, ink: index % 3 === 0 ? 'canary' : 'pale' };
    });
    pen.ribbon('blanket', [{ x: 122, y: GRASS + 1 }, { x: 540, y: GRASS + 1 }], 7, CHECKS, {}, { cut: true, pieces: 4 });
    const hips: Point = { x: 312, y: GRASS - 26 };
    const soles: Point = { x: 322 + sway(t, 0.52, 0.05) * 4, y: hips.y - mix(66, 97, lift) };
    const belly: Point = { x: soles.x + 2, y: soles.y - 24 };
    const roll = sway(t, 0.52, 0.12) * 7;
    const him = body(
      pen,
      'him',
      {
        at: hips,
        size: 1.02,
        turn: 0.8,
        lean: -87,
        head: { turn: 0.66, tilt: -34, nod: -4 },
        face: { eyes: Math.min(blink(t, 2), 0.9), look: { x: 0.6, y: -0.4 }, smile: 1, raise: 0.5, mouth: 0.4 + 0.35 * flies },
        near: { x: belly.x - 66, y: belly.y + 56, bend: { x: -1, y: 0.4 } },
        far: { x: belly.x - 78, y: belly.y + 50, bend: { x: -1, y: 0.4 } },
        nearFoot: { x: soles.x - 4, y: soles.y + 2, bend: { x: 1, y: 0 }, turn: -84 },
        farFoot: { x: soles.x + 8, y: soles.y, bend: { x: 1, y: 0 }, turn: -84 }
      },
      HIM
    );
    // The plane has arms for wings.
    const wing = sway(t, 0.52, 0.2) * 12;
    const boy = body(
      pen,
      'boy',
      {
        at: belly,
        size: 0.74,
        turn: -0.7,
        lean: 78 + roll,
        head: { turn: -0.52, tilt: -34 + roll, nod: -6 },
        face: { eyes: 1, look: { x: -0.5, y: 0.2 }, smile: 1, raise: 0.9, mouth: 0.8 },
        near: { x: belly.x - 66, y: belly.y + 52, bend: { x: 1, y: 0 } },
        far: { x: belly.x - 28, y: belly.y - 66 - wing, bend: { x: 1, y: 0 } },
        nearFoot: { x: belly.x + 66, y: belly.y - 6 + wing * 0.6, bend: { x: 0, y: 1 }, turn: 60 },
        farFoot: { x: belly.x + 64, y: belly.y - 16 - wing * 0.6, bend: { x: 0, y: 1 }, turn: 60 }
      },
      BOY
    );
    him.farArm();
    him.torso();
    him.head();
    him.farLeg();
    him.nearLeg();
    boy.farArm();
    boy.farLeg();
    boy.nearLeg();
    boy.torso();
    boy.head();
    boy.nearArm();
    him.nearArm();
    // She claps, sitting under the tree.
    const claps = Math.max(0, sway(t, 1.5)) ** 0.6;
    const her = body(
      pen,
      'her',
      {
        at: { x: 498, y: GRASS - 26 },
        size: 0.96,
        turn: -0.52,
        lean: -4,
        head: { turn: -0.5, tilt: -5 + sway(t, 0.4) * 3, nod: -9, wind: wind * 0.5 },
        face: { eyes: Math.min(blink(t, 6), 0.95), look: { x: -0.7, y: -0.4 }, smile: 1, mouth: 0.3 * claps },
        near: { x: 452 + claps * 9, y: 294 - claps * 4, bend: { x: 0.4, y: 1 }, turn: -40 },
        far: { x: 440 - claps * 9, y: 292 - claps * 4, bend: { x: -0.4, y: 1 }, turn: -40 },
        nearFoot: { x: 420, y: GRASS - 9, bend: { x: 0, y: -1 } },
        farFoot: { x: 432, y: GRASS - 11, bend: { x: 0, y: -1 } }
      },
      HER
    );
    her.farArm();
    her.farLeg();
    her.nearLeg();
    her.torso();
    her.head();
    her.nearArm();
    // And the little one wants to be next.
    const jumps = Math.max(0, sway(t, 1.25)) * 24;
    const crouch = Math.max(0, -sway(t, 1.25)) * 7;
    const girlLegs = standing(74, GRASS + 4 - jumps, 0.62, 13);
    body(
      pen,
      'girl',
      {
        ...girlLegs,
        at: { x: girlLegs.at.x, y: girlLegs.at.y + crouch },
        size: 0.62,
        turn: 0.4,
        head: { turn: 0.44, nod: -14, tilt: 4 },
        face: { look: { x: 0.6, y: -0.5 }, smile: 1, raise: 0.8, mouth: 0.6 },
        near: { x: 50, y: girlLegs.at.y - 104 - jumps * 0.3, bend: { x: -1, y: 0 } },
        far: { x: 104, y: girlLegs.at.y - 108 - jumps * 0.3, bend: { x: 1, y: 0 } }
      },
      GIRL
    ).all();
  }
};

// ---------- To spend his days making things: one line, and it is alive before he has finished it ----------

const BOAT_AT: Point = { x: 452, y: 338 };
const steadyDraw = (t: number): number => through(t, [0.05, 0], [0.7, 0.3], [1.9, 0.72], [2.2, 0.8]);
const BIRDS = [
  { x: 560, y: 96, size: 1.15 },
  { x: 372, y: 74, size: 0.95 },
  { x: 474, y: 34, size: 0.8 }
] as const;
/** When each of them comes off the mast. */
const born = (bird: number): number => 1.75 + bird * 0.42;
const making: Scene = {
  lasts: 6.4,
  told: 3.3,
  best: 3.2,
  heard: [cue(0.1, 'pencil', { take: 2 }), cue(2.2, 'wave', { level: 0.7 }), ...BIRDS.map((_, index) => cue(born(index), 'note', { take: [4, 6, 8][index] ?? 4, level: 0.8 }))],
  draw(pen, t) {
    const size = 1.2;
    const draws = steadyDraw(t);
    const lives = ease(t, 2.2, 3);
    const legs = standing(128, FLOOR, size, 17);
    const scribble = 1 - ease(t, 2.1, 2.5);
    const tip: Point = { x: 236 + sway(t, 1.4) * 9 * scribble, y: mix(188, 262, 1 - scribble) + sway(t, 2.1) * 12 * scribble };
    pen.light({ at: { x: 420, y: 190 }, reach: mix(190, 420, clamp(t / 2.4)), near: 0.55, rest: 0.3, ink: 'paper' });
    floor(pen, 'floor', FLOOR + 5, 170, 150);
    const him = body(
      pen,
      'him',
      {
        ...legs,
        at: { x: legs.at.x + 4 * scribble, y: legs.at.y + breath(t) * 1.5 },
        size,
        turn: 0.48,
        lean: mix(-4, 5, scribble),
        head: { turn: 0.54, nod: through(t, [0, 6], [0.8, 4], [1.6, -8], [2.6, -14], [4.6, -10]), tilt: through(t, [0, 0], [1.8, 4], [3.4, -4], [5, 3]) },
        face: { eyes: Math.min(blink(t, 2), mix(1, 0.94, scribble)), look: { x: 0.8, y: through(t, [0, 0.4], [1.2, 0.2], [2, -0.6], [3, -0.7], [4.4, 0]) }, smile: mix(0.3, 1, ease(t, 0.8, 2)), raise: mix(0.1, 0.8, ease(t, 1, 2)) },
        near: { x: legs.at.x - 42, y: legs.at.y - 6 },
        far: { x: tip.x - 26, y: tip.y + 26, bend: { x: 0.2, y: 1 }, turn: -20 }
      },
      HIM
    );
    him.legs();
    him.torso();
    him.head();
    him.nearArm();
    pen.ribbon('pencil', [{ x: tip.x - 46, y: tip.y + 46 }, { x: tip.x - 7, y: tip.y + 8 }], 5.6, { lit: 'canary', base: 'canary', shade: 'orange', least: 0.4 }, {}, { cut: true, pieces: 3, fine: 1.4 });
    pen.ribbon('pencil.point', [{ x: tip.x - 6, y: tip.y + 7 }, tip], (along) => mix(5, 1, along), PAPER, {}, { cut: true, pieces: 3, fine: 1.6 });
    him.farArm();

    // What he draws fills up and is there.
    const fills = ease(t, 2.05, 3);
    // One stroke: it goes down to the sea, makes a boat, goes up its mast and lets a bird go. What it has drawn already moves.
    const sea = (x: number): number => 366 + Math.sin(x * 0.045 - t * 2.4) * 7 * mix(0.55, 1, lives);
    const drift = lives * (sway(t, 0.13) * 16);
    const rocks = ((sway(t, 0.42) * 6 * lives) / 180) * Math.PI;
    const onBoard = (x: number, y: number): Point => ({
      x: BOAT_AT.x + drift + x * Math.cos(rocks) - y * Math.sin(rocks),
      y: BOAT_AT.y + (sea(BOAT_AT.x) - 366) * 0.8 + x * Math.sin(rocks) + y * Math.cos(rocks)
    });
    const water = (from0: number, to: number): readonly Point[] => Array.from({ length: 9 }, (_, step) => mix(from0, to, step / 8)).map((x) => ({ x, y: sea(x) }));
    const boat: readonly Point[] = [onBoard(-76, 0), onBoard(-56, 30), onBoard(46, 30), onBoard(74, 0), onBoard(0, 0), onBoard(-4, -118), onBoard(-46, -14), onBoard(0, -14), onBoard(3, -112), onBoard(62, -16), onBoard(4, -14), onBoard(2, -128)];
    pen.ribbon('boat.hull', [onBoard(-68, 6), onBoard(-48, 17), onBoard(44, 17), onBoard(68, 6)], (along) => 6 + 9 * Math.sin(Math.PI * clamp(along * 0.86 + 0.07)), ORANGE, { shown: fills }, { pieces: 8 });
    pen.ribbon('boat.sail-a', [onBoard(-7, -112), onBoard(-26, -20)], (along) => 1 + 17 * along, PAPER, { shown: fills }, { cut: true, pieces: 5 });
    pen.ribbon('boat.sail-b', [onBoard(7, -106), onBoard(32, -20)], (along) => 1 + 24 * along, { lit: 'paper', base: 'canary', shade: 'orange', least: 0.3 }, { shown: fills }, { cut: true, pieces: 5 });
    const start: Point = { x: mix(tip.x, 244, ease(t, 2.1, 2.5)), y: mix(tip.y, 236, ease(t, 2.1, 2.5)) };
    pen.line('stroke.sea', [start, { x: 216, y: 286 }, { x: 236, y: 344 }, ...water(262, 372)], { ink: 'canary', size: 3.3, apart: 5.4, until: clamp(draws / 0.26), shown: draws > 0 ? 1 : 0 });
    pen.line('stroke.boat', boat, { ink: 'paper', size: 3.4, apart: 5.4, until: clamp((draws - 0.24) / 0.46) });
    pen.line('stroke.far-sea', water(524, 654), { ink: 'canary', size: 3.3, apart: 5.4, until: ease(t, 1.7, 2.3) });
    // The birds: they come off the top of the mast one after another.
    BIRDS.forEach((bird, index) => {
      const leaves = born(index);
      const life = clamp((t - leaves) / 2.6);
      const eased = 1 - (1 - life) ** 2;
      const mast = onBoard(2, -128);
      const place: Point = {
        x: mix(mast.x, bird.x, eased) + Math.sin(eased * 5 + index) * 22 * (1 - eased) + sway(t, 0.2, index * 0.4) * 9 * eased,
        y: mix(mast.y, bird.y, eased) + sway(t, 0.31, index * 0.3) * 7 * eased
      };
      const flap = Math.sin(t * 9 + index * 2) * mix(1, 0.6, eased);
      const wide = bird.size * ease(t, leaves, leaves + 0.4);
      pen.line(
        `bird-${index}`,
        [
          { x: place.x - 34 * wide, y: place.y - (10 + flap * 17) * wide },
          { x: place.x - 15 * wide, y: place.y - (14 + flap * 8) * wide },
          { x: place.x, y: place.y },
          { x: place.x + 15 * wide, y: place.y - (14 + flap * 8) * wide },
          { x: place.x + 34 * wide, y: place.y - (10 + flap * 17) * wide }
        ],
        { ink: index === 1 ? 'canary' : 'paper', size: t < leaves ? 0 : 3.3, apart: 5 }
      );
    });
  }
};
export const WANTS = { eating, couple, family, picnic, making };
