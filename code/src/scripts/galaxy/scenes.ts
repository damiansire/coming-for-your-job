// What he says, as drawings the stars can take. Flat shapes in the page's inks and nothing finer than a couple of
// dots: these are never seen as drawings, only printed into stars (print.ts), where a thin line would break up.
//
// A scene is a stack of layers. A layer that sways moves as one piece, so the stars that make the rocket lift together.

import type { Picture } from '../../content/galaxy-talk';

export const SCENE = { width: 660, height: 440 } as const;

export interface Sway {
  /** How far it goes each way, in scene units. */
  readonly x: number;
  readonly y: number;
  /** Turns per second. */
  readonly rate: number;
}

export interface Layer {
  readonly markup: string;
  readonly sway: Sway | null;
}

export interface Scene {
  readonly layers: readonly Layer[];
  /** Built from the ground up, instead of everywhere at once. */
  readonly rises: boolean;
}

const PAPER = '#F3ECDD';
const ORANGE = '#FF5A36';
const OVER = '#1F192A';
const PALE = '#C9D3F7';
const CANARY = '#F4DF7E';
const RED = '#FF2A3C';

const fill = (colour: string, d: string): string => `<path fill="${colour}" d="${d}"/>`;
const line = (colour: string, width: number, d: string): string =>
  `<path fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
const disc = (colour: string, x: number, y: number, r: number): string => `<circle fill="${colour}" cx="${x}" cy="${y}" r="${r}"/>`;
const slab = (colour: string, x: number, y: number, width: number, height: number, round = 0): string =>
  `<rect fill="${colour}" x="${x}" y="${y}" width="${width}" height="${height}" rx="${round}"/>`;
/** Puts a drawing somewhere, at a size, facing left as drawn or turned to face right. */
const put = (drawing: string, x: number, y: number, size: number, facing: 'left' | 'right' = 'left'): string =>
  `<g transform="translate(${x} ${y}) scale(${facing === 'left' ? size : -size} ${size})">${drawing}</g>`;

// ---------- People: the Operator's proportions, origin at the feet, 300 units tall, facing left ----------

type Hair = 'his' | 'long' | 'tuft' | 'pigtails';

const HEAD = 'M-58 -228 C-58 -270 -28 -296 8 -294 C46 -292 68 -262 66 -224 C64 -200 50 -176 20 -165 C6 -160 -18 -158 -32 -164 C-48 -171 -58 -196 -58 -228Z';
// His own, the same path the Operator wears.
const HIS_HAIR =
  'M-62 -238 C-66 -280 -24 -314 22 -304 C30 -316 44 -318 52 -312 C46 -308 44 -302 46 -296 C72 -278 80 -240 66 -210 C60 -200 50 -198 50 -214 C50 -232 40 -250 24 -258 C-4 -268 -34 -262 -62 -238Z';
const FRINGE = 'M-64 -234 C-64 -290 -12 -314 36 -300 C78 -286 86 -236 78 -190 C64 -196 54 -214 52 -236 C30 -240 8 -256 -4 -276 C-18 -254 -40 -240 -64 -234Z';

const hairBehind = (hair: Hair, colour: string): string => {
  switch (hair) {
    case 'long':
      return fill(colour, 'M-30 -290 C20 -330 92 -300 92 -230 C92 -190 104 -160 96 -128 C76 -112 40 -116 26 -132 L10 -200Z');
    case 'pigtails':
      return disc(colour, 88, -236, 30) + disc(colour, 98, -200, 22) + disc(colour, -62, -276, 22);
    case 'his':
    case 'tuft':
      return '';
    default: {
      const unknown: never = hair;
      throw new Error(`No hair called ${String(unknown)}`);
    }
  }
};

const hairInFront = (hair: Hair, colour: string): string => {
  if (hair === 'his') return fill(colour, HIS_HAIR);
  if (hair === 'tuft') return fill(colour, 'M-60 -244 C-54 -292 -10 -304 6 -300 C2 -322 24 -330 34 -324 C30 -314 34 -304 40 -300 C76 -280 78 -236 64 -212 C54 -226 48 -246 30 -258 C0 -268 -34 -262 -60 -244Z');
  return fill(colour, FRINGE);
};

interface Look {
  readonly hair: Hair;
  readonly hairInk: string;
  /** Line weight of the face. Small people need a heavier one to survive the dots. */
  readonly weight: number;
  readonly mouth?: string;
  readonly eyes?: string;
}

const SMILE = 'M-44 -196 C-34 -172 -8 -172 2 -194';

/** Happy eyes are shut. The open ones are for when something is wrong, or worth a look. */
const OPEN_EYES = disc(OVER, -40, -220, 9) + disc(OVER, -1, -220, 10);

const face = ({ hair, hairInk, weight, mouth = line(OVER, weight, SMILE), eyes = line(OVER, weight, 'M-48 -220 Q-40 -234 -31 -220 M-12 -220 Q-1 -236 11 -220') }: Look): string =>
  hairBehind(hair, hairInk) +
  fill(PAPER, HEAD) +
  hairInFront(hair, hairInk) +
  eyes +
  mouth;

const torso = (shirt: string): string => fill(shirt, 'M-46 -56 C-60 -104 -54 -152 -22 -166 C4 -176 40 -170 50 -148 C62 -118 58 -86 48 -56Z');
const legs = fill(OVER, 'M-42 -64 L-42 -14 L-60 -10 L-60 0 L-10 0 L-4 -60Z M4 -60 L8 0 L-10 0 L46 0 L44 -64Z');
const arm = (shirt: string, d: string, handX: number, handY: number): string => line(shirt, 27, d) + disc(PAPER, handX, handY, 15);

const HIM: Look = { hair: 'his', hairInk: OVER, weight: 8 };
const HER: Look = { hair: 'long', hairInk: ORANGE, weight: 8 };
const BOY: Look = { hair: 'tuft', hairInk: OVER, weight: 11 };
const GIRL: Look = { hair: 'pigtails', hairInk: ORANGE, weight: 11 };

const standing = (look: Look, shirt: string, arms: string): string => legs + arms + torso(shirt) + face(look);
/** From the waist up, for whoever sits behind or on something. */
const seated = (look: Look, shirt: string, arms: string): string => torso(shirt) + arms + face(look);

const WORRIED = line(OVER, 9, 'M-42 -180 Q-22 -200 -2 -180');
const TALKING = fill(OVER, 'M-40 -192 C-30 -200 -10 -200 0 -192 C0 -174 -12 -168 -22 -168 C-32 -168 -40 -176 -40 -192Z');

// The one who came for the job. Same height as a person, so the two can pull on the same thing.
const SEATED_ROBOT =
  line(PALE, 8, 'M0 -280 L0 -312') +
  disc(RED, 0, -318, 13) +
  slab(PALE, -54, -168, 108, 110, 18) +
  disc(ORANGE, 0, -116, 14) +
  slab(PALE, -68, -290, 136, 112, 26) +
  slab(OVER, -52, -266, 104, 62, 18) +
  disc(CANARY, -24, -236, 12) +
  disc(CANARY, 24, -236, 12);
const ROBOT = slab(OVER, -38, -64, 26, 64, 4) + slab(OVER, 12, -64, 26, 64, 4) + SEATED_ROBOT;

const balloon = (x: number, y: number, width: number, height: number, tailX: number): string =>
  slab(PAPER, x, y, width, height, Math.min(width, height) * 0.32) + fill(PAPER, `M${tailX - 22} ${y + height - 8} L${tailX + 22} ${y + height - 8} L${tailX - 18} ${y + height + 36}Z`);

// ---------- The scenes, in the order he says them ----------

const still = (markup: string): Layer => ({ markup, sway: null });
const moving = (markup: string, x: number, y: number, rate: number): Layer => ({ markup, sway: { x, y, rate } });
const scene = (...layers: readonly Layer[]): Scene => ({ layers, rises: false });

const zed = (x: number, y: number, size: number): string => line(PAPER, size * 0.26, `M${x} ${y} L${x + size} ${y} L${x} ${y + size} L${x + size} ${y + size}`);

// Is she awake? The moon, with a nightcap on.
const sleeping = scene(
  still(
    disc(CANARY, 270, 248, 158) +
      disc(PAPER, 356, 330, 22) +
      disc(PAPER, 180, 340, 14) +
      line(OVER, 15, 'M172 246 Q204 276 236 246 M300 246 Q332 276 364 246') +
      line(OVER, 13, 'M246 318 Q268 332 290 318') +
      fill(ORANGE, 'M122 182 C150 60 320 20 470 120 C440 130 424 150 418 182 C330 140 210 140 122 182Z') +
      line(PAPER, 26, 'M122 184 C210 142 330 142 416 184') +
      disc(PAPER, 478, 128, 27)
  ),
  moving(zed(470, 226, 34), 4, 8, 0.4),
  moving(zed(520, 130, 50), -5, 9, 0.35),
  moving(zed(580, 24, 66), 6, 8, 0.3)
);

const LAPTOP = slab(PAPER, -66, -96, 132, 88, 10) + slab(OVER, -54, -84, 108, 64, 5) + line(CANARY, 8, 'M-40 -66 L0 -66 M-28 -48 L26 -48 M-40 -32 L-6 -32') + slab(PAPER, -84, -10, 168, 16, 7);

// Coming for my job: whoever pulls harder keeps the laptop.
const tugging = scene(
  still(put(ROBOT, 118, 420, 1.22) + put(legs + torso(PALE) + face({ ...HIM, mouth: WORRIED, eyes: OPEN_EYES }), 546, 420, 1.26)),
  moving(line(PALE, 30, 'M166 254 L246 262') + line(PALE, 34, 'M506 252 L414 262') + put(LAPTOP, 330, 292, 1.06) + disc(PALE, 250, 264, 20) + disc(PAPER, 410, 264, 21), 17, 0, 0.7)
);

const key = (x: number, y: number, ink: string): string => slab(ink, x, y, 34, 34, 8);

// Only the typing: the keys fly off.
const typing = scene(
  still(
    put(torso(PALE) + face(HIM), 196, 476, 1.4, 'right') +
      slab(ORANGE, 50, 388, 560, 34, 10) +
      slab(OVER, 336, 368, 190, 18, 6) +
      fill(PAPER, 'M512 368 L572 196 L594 204 L534 374Z')
  ),
  moving(line(PALE, 34, 'M248 350 L370 338') + disc(PAPER, 384, 344, 22), 0, 10, 2.3),
  moving(line(PALE, 34, 'M262 320 L430 324') + disc(PAPER, 446, 336, 22), 0, -10, 2.3),
  moving(key(380, 236, CANARY) + key(466, 130, PAPER), 5, 13, 0.6),
  moving(key(424, 176, RED) + key(392, 70, PALE), -6, -13, 0.5),
  moving(key(500, 44, CANARY) + key(330, 150, PAPER), 6, 10, 0.4)
);

const brace = (ink: string, x: number, side: 1 | -1): string =>
  line(ink, 34, `M${x} 46 C${x - side * 62} 46 ${x - side * 44} 96 ${x - side * 44} 150 C${x - side * 44} 200 ${x - side * 56} 220 ${x - side * 92} 226 C${x - side * 56} 232 ${x - side * 44} 252 ${x - side * 44} 302 C${x - side * 44} 356 ${x - side * 62} 406 ${x} 406`);

// What he is: himself, between braces.
const programmer = scene(
  still(put(standing(HIM, PALE, arm(PALE, 'M-34 -146 L-84 -112 L-50 -78', -46, -76) + arm(PALE, 'M38 -146 L88 -112 L52 -78', 48, -76)), 330, 424, 1.24)),
  moving(brace(CANARY, 170, 1), -7, 0, 0.4),
  moving(brace(CANARY, 490, -1), 7, 0, 0.4)
);

// The same desk, with somebody else at it: the robot types, the code comes out in order, and he looks on.
const replaced = scene(
  still(
    put(SEATED_ROBOT, 118, 484, 1.3) +
      slab(ORANGE, 20, 388, 440, 34, 10) +
      slab(OVER, 212, 368, 160, 18, 6) +
      fill(PAPER, 'M366 368 L418 206 L440 214 L388 374Z') +
      put(standing({ ...HIM, eyes: OPEN_EYES }, PALE, arm(PALE, 'M-34 -146 L-58 -84', -60, -74) + arm(PALE, 'M38 -146 L62 -84', 64, -74)), 560, 424, 1.14)
  ),
  moving(line(PALE, 30, 'M178 346 L250 338') + disc(OVER, 262, 344, 20), 0, 10, 2.3),
  moving(line(PALE, 30, 'M184 318 L310 324') + disc(OVER, 324, 336, 20), 0, -10, 2.3),
  moving(slab(CANARY, 236, 34, 150, 22, 9) + slab(PAPER, 266, 74, 170, 22, 9) + slab(PALE, 266, 114, 110, 22, 9) + slab(CANARY, 236, 154, 80, 22, 9), 0, 7, 0.45)
);

const asks = (ink: string): string => line(ink, 56, 'M-92 -92 C-92 -186 92 -190 92 -84 C92 -8 0 -16 0 62') + disc(ink, 0, 146, 35);

const asking = scene(
  moving(put(asks(CANARY), 330, 232, 1.06), 0, 8, 0.35),
  moving(put(asks(ORANGE), 112, 266, 0.5), 5, -10, 0.45),
  moving(put(asks(PALE), 552, 210, 0.58), -5, -9, 0.4)
);

// Talking to somebody, and no telling yet to whom.
const talking = scene(
  still(put(seated({ ...HIM, mouth: TALKING, eyes: OPEN_EYES }, PALE, ''), 168, 486, 1.42, 'right')),
  moving(balloon(296, 52, 320, 168, 340) + disc(OVER, 384, 136, 19) + disc(ORANGE, 456, 136, 19) + disc(OVER, 528, 136, 19), 0, 9, 0.5)
);

// What for? One has the piece, the other has the gap.
const PIECE_FACE = disc(OVER, -28, -10, 11) + disc(OVER, 28, -10, 11) + line(OVER, 11, 'M-26 24 Q0 50 26 24');
const fitting = scene(
  moving(slab(PALE, 72, 118, 214, 214, 20) + disc(PALE, 300, 225, 40) + put(PIECE_FACE, 172, 222, 1.2), 15, 0, 0.45),
  moving(fill(ORANGE, 'M340 118 L576 118 C588 118 596 126 596 138 L596 312 C596 324 588 332 576 332 L340 332 C328 332 322 324 322 312 L322 268 A48 48 0 1 0 322 182 L322 138 C322 126 328 118 340 118Z') + put(PIECE_FACE, 482, 222, 1.2), -15, 0, 0.45)
);

const shouting = (hair: Hair, hairInk: string): Look => ({ hair, hairInk, weight: 9, mouth: TALKING, eyes: OPEN_EYES });
const warning = (x: number, y: number): string => balloon(x - 46, y, 92, 94, x) + line(RED, 17, `M${x} ${y + 22} L${x} ${y + 50}`) + disc(RED, x, y + 74, 9);

// Out there, everybody says.
const crowd = scene(
  still(
    put(seated(shouting('long', ORANGE), CANARY, ''), 118, 470, 1.02, 'right') +
      put(seated(shouting('tuft', OVER), PALE, ''), 330, 478, 1.1) +
      put(seated(shouting('his', CANARY), ORANGE, ''), 544, 470, 1.02)
  ),
  moving(warning(150, 20), 0, 10, 0.7),
  moving(warning(336, 6), 0, -10, 0.6),
  moving(warning(530, 20), 0, 10, 0.8)
);

// All smoke: the robot goes up in it, from the feet.
const puffs = (ink: string, ...at: ReadonlyArray<readonly [number, number, number]>): string => at.map(([x, y, r]) => disc(ink, x, y, r)).join('');
const vanishing = scene(
  still(put(ROBOT, 286, 420, 1.2)),
  moving(puffs(PAPER, [196, 392, 44], [262, 372, 56], [336, 380, 52], [398, 396, 38], [232, 330, 32], [350, 322, 38]), 8, 4, 0.4),
  moving(puffs(PAPER, [428, 292, 40], [470, 246, 33], [418, 222, 24]), 7, 11, 0.45),
  moving(puffs(PALE, [516, 184, 27], [472, 150, 20], [554, 126, 19]), -8, 12, 0.5),
  moving(puffs(PAPER, [520, 84, 14], [582, 62, 12], [548, 30, 9]), 9, 12, 0.55)
);

// The box everybody knows, with the plant in it, and who stays at the desk.
const dismissed = scene(
  still(
    put(ROBOT, 512, 372, 0.98) + slab(ORANGE, 382, 300, 260, 26, 8) + slab(ORANGE, 400, 320, 22, 100, 4) + slab(ORANGE, 602, 320, 22, 100, 4) + put(LAPTOP, 470, 300, 0.72)
  ),
  moving(
    put(legs + torso(PALE) + face({ ...HIM, mouth: WORRIED, eyes: OPEN_EYES }), 208, 420, 1.22) +
      line(PAPER, 8, 'M96 244 L96 190') +
      fill(CANARY, 'M96 214 C60 210 50 180 56 160 C84 164 98 186 96 214Z M96 200 C130 196 140 164 132 146 C106 152 94 174 96 200Z') +
      slab(ORANGE, 34, 244, 136, 98, 6) +
      line(OVER, 8, 'M86 270 L118 270') +
      line(PALE, 32, 'M196 252 L164 306') +
      disc(PAPER, 156, 316, 20),
    -12,
    0,
    0.4
  )
);

const BORED_EYES = line(OVER, 9, 'M-54 -226 L-28 -226 M-14 -226 L14 -226') + disc(OVER, -40, -216, 7) + disc(OVER, 0, -216, 8);
const sheets = (x: number, count: number): string => Array.from({ length: count }, (_, n) => slab(n % 2 === 0 ? PAPER : PALE, x + (n % 3) * 5, 372 - n * 15, 124, 13, 3)).join('');

// Where the fun was there is a pile to approve, and a clock.
const stamping = scene(
  still(
    put(torso(PALE) + face({ ...HIM, mouth: line(OVER, 9, 'M-38 -182 L-6 -182'), eyes: BORED_EYES }), 290, 474, 1.34) +
      slab(ORANGE, 40, 388, 580, 34, 10) +
      sheets(60, 4) +
      sheets(480, 14) +
      disc(PAPER, 96, 96, 58) +
      line(OVER, 9, 'M96 96 L96 58 M96 96 L124 112')
  ),
  moving(line(PALE, 34, 'M232 350 L150 290') + disc(PAPER, 138, 280, 22) + slab(RED, 124, 270, 26, 36, 8) + slab(RED, 100, 300, 74, 17, 5), 0, 15, 0.8)
);

const done = (x: number, y: number, ink: string): string => slab(ink, x, y, 108, 66, 10) + line(OVER, 12, `M${x + 34} ${y + 34} L${x + 48} ${y + 48} L${x + 76} ${y + 20}`);

// Never made so much: it piles up on both sides.
const proud: Scene = {
  rises: true,
  layers: [
    still(
      [0, 1, 2, 3, 4].map((n) => done(40 + (n % 2) * 12, 354 - n * 74, [CANARY, PALE, ORANGE, PAPER, CANARY][n] ?? PAPER)).join('') +
        [0, 1, 2, 3].map((n) => done(506 - (n % 2) * 12, 354 - n * 74, [PALE, ORANGE, CANARY, PALE][n] ?? PAPER)).join('') +
        put(standing(HIM, PALE, arm(PALE, 'M-34 -140 L-88 -206', -96, -220) + arm(PALE, 'M38 -140 L92 -206', 100, -220)), 330, 420, 1.24)
    )
  ]
};

const keyframe = (x: number): string => fill(CANARY, `M${x} 352 L${x + 18} 372 L${x} 392 L${x - 18} 372Z`);

// A ball that jumps, over the frames that make it jump.
const animating = scene(
  still(
    [0, 1, 2, 3, 4, 5, 6].map((n) => disc(PALE, 96 + n * 38, 290 - Math.sin((n / 6) * Math.PI) * 190, 9 + n)).join('') +
      slab(OVER, 40, 340, 580, 64, 12) +
      [96, 208, 330, 452, 564].map(keyframe).join('')
  ),
  moving(disc(ORANGE, 452, 190, 58) + disc(PAPER, 432, 168, 13), 0, 78, 0.75),
  moving(fill(RED, 'M300 296 L360 296 L330 334Z'), 234, 0, 0.18)
);

const commit = (ink: string, x: number, y: number): string => disc(OVER, x, y, 27) + disc(ink, x, y, 18);

// A feature leaves the main line and comes back to it, approved.
const merging: Scene = {
  rises: false,
  layers: [
    still(
      line(PALE, 20, 'M40 340 L620 340') +
        line(ORANGE, 20, 'M130 340 C190 340 170 170 240 170 L400 170 C470 170 450 340 520 340') +
        commit(PALE, 90, 340) +
        commit(PALE, 300, 340) +
        commit(ORANGE, 250, 170) +
        commit(ORANGE, 326, 170) +
        commit(ORANGE, 402, 170)
    ),
    moving(disc(CANARY, 524, 330, 62) + line(OVER, 19, 'M496 332 L518 354 L556 306'), 0, 8, 0.6)
  ]
};

const tag = (word: string, y: number, ink: string): string =>
  slab(ink, 352, y, 270, 100, 18) +
  `<text x="487" y="${y + 70}" text-anchor="middle" font-family="Consolas, Menlo, monospace" font-weight="700" font-size="68" fill="${OVER}">${word}</text>`;

// Two hours over the name of a variable.
const naming = scene(
  still(put(seated(HIM, PALE, ''), 160, 486, 1.42, 'right')),
  still(tag('tmp', 28, PAPER) + line(RED, 15, 'M372 112 L602 44')),
  still(tag('data2', 162, PAPER) + line(RED, 15, 'M372 246 L602 178')),
  moving(tag('price', 300, CANARY), 0, 8, 0.6)
);

const bar = (x: number, height: number, ink: string): string => slab(ink, x, 220 - height / 2, 22, height, 11);

// Written on the left, heard on the right.
const voicing = scene(
  still(
    slab(PAPER, 36, 84, 226, 272, 18) +
      [0, 1, 2, 3, 4].map((n) => slab(n === 1 ? ORANGE : OVER, 66, 122 + n * 44, [166, 130, 166, 96, 144][n] ?? 120, 18, 8)).join('') +
      line(PAPER, 18, 'M292 220 L344 220 M322 194 L348 220 L322 246')
  ),
  moving(bar(384, 80, CANARY) + bar(452, 250, ORANGE) + bar(520, 170, CANARY) + bar(588, 90, ORANGE), 0, 11, 1.3),
  moving(bar(418, 170, ORANGE) + bar(486, 300, CANARY) + bar(554, 230, ORANGE) + bar(622, 50, CANARY), 0, -11, 1.3)
);

const twinkle = (x: number, y: number, size: number, ink: string): string => put(fill(ink, 'M0 -46 C5 -15 15 -5 46 0 C15 5 5 15 0 46 C-5 15 -15 5 -46 0 C-15 -5 -5 -15 0 -46Z'), x, y, size);

// A cut stone: the same feature, with the time it needed.
const polished = scene(
  still(
    fill(PALE, 'M198 116 L462 116 L560 214 L330 420 L100 214Z') +
      fill(PAPER, 'M198 116 L264 214 L100 214Z M330 116 L396 214 L264 214Z M462 116 L560 214 L396 214Z') +
      fill(CANARY, 'M264 214 L396 214 L330 420Z') +
      line(OVER, 7, 'M198 116 L462 116 L560 214 L330 420 L100 214Z M100 214 L560 214 M198 116 L264 214 L330 116 L396 214 L462 116 M264 214 L330 420 L396 214')
  ),
  moving(twinkle(92, 84, 1.1, CANARY) + twinkle(580, 330, 0.9, PAPER), 0, 9, 0.6),
  moving(twinkle(586, 70, 1.4, PAPER) + twinkle(130, 366, 0.8, ORANGE), 0, -9, 0.5)
);

// Close enough to see the one dot that was off.
const details = scene(
  still(
    put(seated({ ...HIM, eyes: OPEN_EYES }, PALE, ''), 152, 486, 1.36, 'right') +
      [0, 1, 2, 3, 4, 5].flatMap((column) => [0, 1, 2, 3].map((row) => (column > 0 && column < 5 && row < 3 ? '' : disc(PALE, 330 + column * 56, 60 + row * 106, 11)))).join('')
  ),
  moving(
    line(ORANGE, 30, 'M380 300 L300 388') +
      disc(OVER, 462, 206, 126) +
      disc(PAPER, 462, 206, 106) +
      disc(OVER, 420, 172, 19) +
      disc(OVER, 500, 172, 19) +
      disc(OVER, 420, 246, 19) +
      twinkle(502, 246, 0.95, ORANGE),
    11,
    8,
    0.35
  )
);

const sad = (hair: Hair, hairInk: string): Look => ({ hair, hairInk, weight: 9, mouth: WORRIED, eyes: OPEN_EYES });

// Nobody is happy: one cloud for all of them.
const raining = scene(
  still(
    put(seated(sad('his', OVER), PALE, ''), 130, 480, 0.98, 'right') + put(seated(sad('long', ORANGE), CANARY, ''), 334, 486, 1) + put(seated(sad('tuft', OVER), ORANGE, ''), 540, 480, 0.98)
  ),
  moving(disc(PAPER, 230, 72, 52) + disc(PAPER, 316, 56, 62) + disc(PAPER, 410, 72, 54) + slab(PAPER, 180, 70, 284, 56, 28), 10, 0, 0.25),
  moving(line(PALE, 11, 'M214 142 L206 164 M284 142 L276 164 M354 142 L346 164 M424 142 L416 164'), 0, 10, 1.1)
);

const GOURD = 'M-103 -138 C-108 -130 -114 -118 -112 -104 C-110 -90 -100 -81 -86 -81 C-72 -81 -61 -90 -59 -104 C-57 -118 -63 -130 -67 -138Z';

const offering = scene(
  still(
    put(
      fill(PAPER, GOURD) +
        line(ORANGE, 7, 'M-109 -122 C-96 -116 -76 -116 -63 -122') +
        `<ellipse cx="-85" cy="-139" rx="21" ry="6.5" fill="${OVER}"/>` +
        line(PALE, 5.5, 'M-82 -142 L-62 -178 L-48 -181'),
      648,
      716,
      3.7
    )
  ),
  moving(line(PAPER, 13, 'M276 152 C256 128 296 110 276 82'), 5, 8, 0.5),
  moving(line(PAPER, 13, 'M330 146 C310 122 350 104 330 76'), -5, 8, 0.45)
);

// A chivito, with everything in it, on its way to an open mouth.
const CHIVITO =
  fill(CANARY, 'M-74 -8 C-74 -56 -38 -72 0 -72 C38 -72 74 -56 74 -8Z') +
  line(PAPER, 7, 'M-30 -46 L-22 -50 M4 -54 L12 -54 M32 -42 L40 -38') +
  slab(PALE, -80, -8, 160, 12, 6) +
  slab(RED, -74, 4, 148, 13, 6) +
  slab(OVER, -78, 17, 156, 18, 8) +
  fill(CANARY, 'M-74 35 L74 35 C74 58 60 64 44 64 L-44 64 C-60 64 -74 58 -74 35Z');

const OPEN_MOUTH = fill(OVER, 'M-50 -198 C-40 -204 -16 -204 -4 -196 C-4 -168 -20 -160 -32 -164 C-44 -168 -50 -182 -50 -198Z');

const eating: Scene = {
  rises: false,
  layers: [
    still(put(torso(PALE) + face({ ...HIM, weight: 7, mouth: OPEN_MOUTH }), 372, 470, 1.4)),
    still(
      slab(ORANGE, 60, 384, 540, 40, 12) +
        fill(PAPER, 'M430 384 L590 384 L566 366 L454 366Z') +
        [0, 1, 2, 3, 4].map((n) => line(CANARY, 13, `M${474 + n * 18} 362 L${466 + n * 22} ${318 + (n % 2) * 14}`)).join('')
    ),
    {
      markup: put(CHIVITO, 238, 268, 1.12) + line(PALE, 38, 'M330 372 L300 322') + disc(PAPER, 290, 304, 24) + line(PALE, 38, 'M250 384 L196 350') + disc(PAPER, 184, 326, 24),
      sway: { x: 14, y: 4, rate: 0.55 }
    }
  ]
};

const HEART = 'M0 40 C-70 -10 -56 -62 -24 -62 C-8 -62 0 -50 0 -40 C0 -50 8 -62 24 -62 C56 -62 70 -10 0 40Z';

const couple: Scene = {
  rises: false,
  layers: [
    still(put(seated(HIM, PALE, ''), 206, 494, 1.38, 'right') + put(seated(HER, CANARY, ''), 462, 494, 1.34)),
    // Their hands meet in the middle.
    still(line(PALE, 34, 'M246 372 L318 412') + line(CANARY, 34, 'M424 372 L350 412') + disc(PAPER, 334, 412, 24)),
    { markup: put(fill(RED, HEART), 332, 78, 1), sway: { x: 0, y: 9, rate: 0.7 } }
  ]
};

const family: Scene = {
  rises: false,
  layers: [
    still(
      put(standing(HIM, PALE, arm(PALE, 'M-34 -146 L-74 -108', -84, -98) + arm(PALE, 'M38 -146 L74 -112', 84, -104)), 112, 424, 1.26, 'right') +
        put(standing(HER, CANARY, arm(CANARY, 'M-34 -146 L-74 -108', -84, -98) + arm(CANARY, 'M38 -146 L74 -112', 84, -104)), 546, 424, 1.2)
    ),
    { markup: put(standing(BOY, ORANGE, arm(ORANGE, 'M-34 -140 L-76 -150', -88, -156) + arm(ORANGE, 'M38 -140 L78 -150', 90, -156)), 262, 424, 0.74, 'right'), sway: { x: 0, y: 6, rate: 1.1 } },
    { markup: put(standing(GIRL, PALE, arm(PALE, 'M-34 -140 L-76 -150', -88, -156) + arm(PALE, 'M38 -140 L78 -150', 90, -156)), 396, 424, 0.68), sway: { x: 0, y: -6, rate: 1.1 } }
  ]
};

const CHECKS = Array.from({ length: 24 }, (_, n) => {
  const column = n % 12;
  const row = Math.floor(n / 12);
  return (column + row) % 2 === 0 ? slab(ORANGE, 60 + column * 45, 366 + row * 30, 45, 30) : '';
}).join('');

const picnic: Scene = {
  rises: false,
  layers: [
    still(
      // The tree, then the cloth, then whoever sits on it.
      slab(OVER, 54, 190, 26, 180) + disc(PALE, 66, 130, 66) + disc(PALE, 24, 168, 46) + disc(PALE, 112, 172, 46) + disc(ORANGE, 48, 120, 9) + disc(ORANGE, 92, 150, 9) + disc(ORANGE, 24, 176, 9)
    ),
    still(slab(PAPER, 60, 366, 540, 60) + CHECKS),
    still(
      put(seated(HIM, PALE, arm(PALE, 'M-30 -140 L-66 -92', -72, -84)), 188, 424, 0.94, 'right') +
        put(seated(HER, CANARY, arm(CANARY, 'M-30 -140 L-66 -92', -72, -84)), 520, 424, 0.9) +
        // The basket between them.
        line(OVER, 9, 'M306 366 C306 316 390 316 390 366') +
        slab(CANARY, 292, 356, 112, 46, 8) +
        line(ORANGE, 8, 'M300 378 L396 378')
    ),
    still(put(seated(BOY, ORANGE, ''), 292, 372, 0.52, 'right') + put(seated(GIRL, PALE, ''), 408, 372, 0.5)),
    { markup: disc(CANARY, 560, 74, 44) + line(CANARY, 10, 'M560 6 L560 -2 M492 74 L484 74 M512 26 L506 20 M608 26 L614 20 M636 74 L644 74 M512 122 L506 128 M608 122 L614 128'), sway: { x: 0, y: 3, rate: 0.3 } },
    { markup: fill(RED, 'M300 22 L346 66 L300 124 L254 66Z') + line(PAPER, 7, 'M300 22 L300 124 M254 66 L346 66') + line(PAPER, 6, 'M300 124 C286 152 316 168 300 196'), sway: { x: 18, y: 10, rate: 0.35 } }
  ]
};

const windows = (x: number, y: number, columns: number, rows: number, ink: string): string =>
  Array.from({ length: columns * rows }, (_, n) => slab(ink, x + (n % columns) * 26, y + Math.floor(n / columns) * 34, 14, 18)).join('');

const CAR =
  fill(ORANGE, 'M-62 0 L-62 -24 C-62 -32 -50 -34 -40 -36 L-22 -62 L26 -62 L46 -36 C60 -34 64 -28 64 -20 L64 0Z') +
  fill(PALE, 'M-26 -38 L-14 -54 L0 -54 L0 -38Z M8 -38 L8 -54 L22 -54 L32 -38Z') +
  disc(OVER, -34, 0, 15) +
  disc(OVER, 36, 0, 15) +
  disc(PAPER, -34, 0, 6) +
  disc(PAPER, 36, 0, 6);

const ROCKET =
  fill(PAPER, 'M0 -150 C34 -116 40 -60 30 0 L-30 0 C-40 -60 -34 -116 0 -150Z') +
  fill(RED, 'M0 -150 C18 -132 28 -112 32 -92 L-32 -92 C-28 -112 -18 -132 0 -150Z M-34 -46 L-62 10 L-28 0Z M34 -46 L62 10 L28 0Z') +
  disc(OVER, 0, -62, 15) +
  disc(PALE, 0, -62, 8) +
  fill(CANARY, 'M-22 6 L22 6 L12 44 L0 70 L-12 44Z') +
  fill(ORANGE, 'M-10 6 L10 6 L0 42Z');

/** The city, flattened to leave room for the road under it. */
const city = (drawing: string): string => `<g transform="scale(1 .88)">${drawing}</g>`;

const making: Scene = {
  rises: true,
  layers: [
    still(
      city(
        slab(PALE, 34, 196, 98, 204) +
          windows(48, 214, 3, 5, OVER) +
          slab(PAPER, 148, 112, 92, 288) +
          windows(161, 130, 3, 7, OVER) +
          // Still going up: bare floors over a finished half.
          slab(CANARY, 256, 270, 112, 130) +
          windows(271, 288, 4, 3, OVER) +
          line(CANARY, 8, 'M260 270 L260 178 M312 270 L312 178 M364 270 L364 178 M256 224 L368 224 M256 178 L368 178') +
          line(ORANGE, 10, 'M404 396 L404 62 M290 62 L470 62 M404 62 L404 34 L298 62 M404 34 L462 62') +
          slab(ORANGE, 446, 62, 26, 26)
      ) + slab(PAPER, 10, 350, 440, 8, 3)
    ),
    still(slab(OVER, 10, 426, 640, 14, 5)),
    { markup: city(line(PAPER, 6, 'M312 70 L312 116') + slab(PAPER, 284, 116, 56, 22, 3)), sway: { x: 9, y: 0, rate: 0.35 } },
    { markup: put(ROCKET, 558, 240, 1.16), sway: { x: 0, y: 24, rate: 0.28 } },
    { markup: put(CAR, 250, 414, 0.8), sway: { x: 170, y: 0, rate: 0.12 } }
  ]
};

const ring = (colour: string, width: number, x: number, y: number, r: number): string =>
  `<circle fill="none" stroke="${colour}" stroke-width="${width}" cx="${x}" cy="${y}" r="${r}"/>`;
const word = (text: string, x: number, y: number, size: number, ink: string): string =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-family="Consolas, Menlo, monospace" font-weight="700" font-size="${size}" fill="${ink}">${text}</text>`;

// The hard part: two roads, and he points at one of them.
const road = (ink: string, d: string): string =>
  line(ink, 64, d) + `<path fill="none" stroke="${OVER}" stroke-width="8" stroke-linecap="round" stroke-dasharray="18 26" d="${d}"/>`;

const choosing = scene(
  still(
    road(PALE, 'M380 440 L380 330 C380 250 270 190 250 70') +
      road(CANARY, 'M380 440 L380 330 C380 250 520 210 580 90') +
      line(OVER, 9, 'M580 90 L580 6') +
      put(
        standing({ ...HIM, mouth: line(OVER, 8, 'M-38 -184 L-8 -184'), eyes: OPEN_EYES }, PALE, arm(PALE, 'M-34 -146 L-96 -214', -104, -222) + arm(PALE, 'M38 -146 L62 -84', 64, -74)),
        150,
        432,
        0.84,
        'right'
      )
  ),
  moving(fill(RED, 'M582 8 L640 24 L582 42Z'), 4, 2, 0.8),
  moving(put(asks(PAPER), 140, 70, 0.26), 0, 8, 0.4)
);

// His letter, opened by somebody else: the robot is already pulling it out.
const opened = scene(
  still(
    fill(PALE, 'M96 222 L240 120 L384 222Z') +
      slab(CANARY, 140, 84, 200, 190, 10) +
      line(OVER, 11, 'M170 122 L304 122 M170 158 L318 158 M170 194 L262 194') +
      line(ORANGE, 10, 'M232 236 C250 214 262 250 290 230') +
      slab(PAPER, 90, 216, 300, 196, 12) +
      line(OVER, 9, 'M98 224 L240 330 L382 224') +
      disc(RED, 240, 334, 26) +
      line(PAPER, 8, 'M234 312 L248 334 L236 356') +
      put(ROBOT, 552, 430, 1.04)
  ),
  moving(line(PALE, 30, 'M510 300 L376 150') + disc(PALE, 352, 124, 26) + disc(OVER, 352, 124, 10), 6, -8, 0.5)
);

const pan = (x: number, contents: string): string =>
  line(PALE, 8, `M${x} 130 L${x - 56} 290 M${x} 130 L${x + 56} 290`) + fill(PAPER, `M${x - 72} 290 L${x + 72} 290 C${x + 62} 338 ${x - 62} 338 ${x - 72} 290Z`) + contents;

// Which ones? Two of the things they say, weighed against each other.
const weighing = scene(
  still(slab(OVER, 318, 120, 24, 274, 6) + slab(OVER, 236, 386, 188, 28, 10) + line(PALE, 18, 'M104 130 L556 130') + disc(PALE, 104, 130, 16) + disc(PALE, 556, 130, 16) + disc(CANARY, 330, 116, 26)),
  moving(pan(110, puffs(PALE, [76, 272, 24], [110, 256, 30], [146, 272, 22])), 0, 10, 0.35),
  moving(
    pan(550, slab(ORANGE, 508, 236, 84, 56, 6) + line(PAPER, 7, 'M550 236 L550 200') + fill(CANARY, 'M550 214 C526 212 518 192 522 178 C542 182 552 196 550 214Z')),
    0,
    -10,
    0.35
  )
);

// Back on the bike after a long time, with the little wheels gone: it wobbles.
const wobbling = scene(
  still(slab(OVER, 30, 432, 600, 10, 5) + line(PAPER, 9, 'M150 120 Q132 152 150 184 M448 120 Q466 152 448 184')),
  moving(
    ring(OVER, 16, 190, 370, 54) +
      disc(PALE, 190, 370, 10) +
      ring(OVER, 16, 410, 370, 54) +
      disc(PALE, 410, 370, 10) +
      line(ORANGE, 14, 'M190 370 L262 286 L372 286 L410 370 M262 286 L300 370 L372 286 M300 370 L190 370') +
      line(OVER, 12, 'M262 286 L254 262 M372 286 L368 240 L348 232') +
      slab(OVER, 226, 252, 58, 16, 7) +
      line(OVER, 24, 'M272 272 L302 328 L298 370') +
      put(seated({ ...HIM, mouth: WORRIED, eyes: OPEN_EYES }, PALE, arm(PALE, 'M-30 -140 L-92 -100', -100, -95)), 262, 316, 0.88, 'right'),
    12,
    0,
    0.9
  ),
  moving(ring(PALE, 10, 532, 414, 18) + line(PALE, 8, 'M532 414 L548 388') + ring(PALE, 10, 600, 414, 18) + line(PALE, 8, 'M600 414 L616 388'), 16, 0, 0.3)
);

const panels = (x: number): string => Array.from({ length: 8 }, (_, n) => slab(n % 3 === 0 ? OVER : PALE, x + (n % 2) * 62, 30 + Math.floor(n / 2) * 62, 52, 52, 8)).join('');

// Where the one who did voices used to work: the microphone is still there, and nobody at it.
const studio = scene(
  still(
    panels(28) +
      panels(518) +
      slab(OVER, 226, 34, 208, 74, 16) +
      word('ON AIR', 330, 87, 44, PALE) +
      line(OVER, 10, 'M164 336 L158 420 M232 336 L238 420') +
      line(ORANGE, 16, 'M236 324 L246 232') +
      slab(ORANGE, 150, 318, 98, 20, 8) +
      line(OVER, 9, 'M330 330 C330 404 430 430 520 422') +
      line(OVER, 12, 'M330 330 L280 420 M330 330 L380 420 M330 330 L330 240') +
      line(PALE, 10, 'M296 214 C296 262 364 262 364 214') +
      slab(PAPER, 300, 130, 60, 112, 30) +
      line(OVER, 7, 'M308 162 L352 162 M306 188 L354 188 M308 214 L352 214')
  ),
  moving(line(PALE, 12, 'M224 262 C224 214 268 214 268 262') + slab(CANARY, 212, 254, 22, 40, 9) + slab(CANARY, 258, 254, 22, 40, 9), 4, 2, 0.35)
);

// Twice as much for the same: the belt only goes faster.
const RUNNER =
  line(OVER, 26, 'M-14 -62 L-56 -30 L-48 0 M14 -62 L36 -28 L80 -36') +
  arm(PALE, 'M38 -146 L62 -110 L44 -84', 42, -78) +
  torso(PALE) +
  arm(PALE, 'M-30 -146 L-64 -112 L-92 -132', -96, -136) +
  face({ ...HIM, mouth: WORRIED, eyes: OPEN_EYES });

const running = scene(
  still(
    slab(OVER, 100, 384, 440, 30, 15) +
      disc(PALE, 118, 399, 11) +
      disc(PALE, 522, 399, 11) +
      slab(OVER, 120, 412, 22, 24, 4) +
      slab(OVER, 498, 412, 22, 24, 4) +
      line(PALE, 14, 'M520 390 L564 206') +
      slab(OVER, 496, 128, 136, 84, 16) +
      word('×2', 564, 190, 60, RED)
  ),
  moving(line(CANARY, 8, 'M140 392 L170 392 M220 392 L250 392 M300 392 L330 392 M380 392 L410 392 M460 392 L490 392'), 18, 0, 2.2),
  moving(put(RUNNER, 304, 384, 0.95, 'right'), 0, 6, 2.2),
  moving(line(PAPER, 10, 'M50 170 L150 170 M30 236 L140 236 M60 302 L160 302') + disc(PALE, 214, 128, 9) + disc(PALE, 198, 166, 7), -14, 0, 1.6)
);

const COWORKER: Look = { hair: 'tuft', hairInk: OVER, weight: 8 };
const desk = (x: number, leg: number): string => slab(ORANGE, x, 300, 200, 22, 8) + slab(ORANGE, leg, 320, 18, 112, 4) + put(LAPTOP, x + 100, 300, 0.7);
const chair = (x: number): string => slab(OVER, x - 60, 410, 120, 16, 6) + line(OVER, 10, `M${x} 426 L${x} 440`);

// He used to turn around and ask the one at the next desk.
const turning = scene(
  still(
    desk(20, 34) +
      desk(440, 608) +
      chair(244) +
      chair(416) +
      put(seated(COWORKER, CANARY, ''), 244, 470, 1.04, 'right') +
      put(seated({ ...HIM, eyes: OPEN_EYES }, PALE, ''), 416, 470, 1.04)
  ),
  moving(balloon(262, 20, 136, 112, 372) + put(asks(OVER), 330, 80, 0.26), 0, 8, 0.5)
);

// While he typed, he thought: his fingers on the keys, and over them an idea coming together letter by letter.
const typingHand = (x: number, side: 1 | -1): string =>
  line(PALE, 40, `M${x - side * 40} 452 L${x} 384`) +
  disc(PAPER, x, 374, 27) +
  line(PAPER, 13, `M${x - 18} 356 L${x - 22} 340 M${x} 350 L${x} 332 M${x + 18} 356 L${x + 22} 340`);

const thinking = scene(
  still(
    slab(OVER, 84, 338, 492, 84, 16) +
      Array.from({ length: 16 }, (_, n) => slab(ORANGE, 104 + (n % 8) * 57, 352 + Math.floor(n / 8) * 30, 44, 22, 6)).join('') +
      slab(ORANGE, 218, 412, 224, 8, 4) +
      word('i', 210, 236, 140, PAPER)
  ),
  moving(word('d', 292, 236, 140, PAPER), 0, 3, 0.5),
  moving(word('e', 374, 244, 140, PAPER), 0, 7, 0.55),
  moving(word('a', 456, 276, 140, CANARY), 0, 24, 0.6),
  moving(twinkle(330, 66, 0.9, CANARY), 0, 6, 0.4),
  moving(typingHand(214, 1) + typingHand(446, -1), 0, 7, 2.3)
);

/** A pencil standing on its point at x, y, leaning up and to the right. */
const PENCIL_TILT = -50;
const pencil = (x: number, y: number, size = 1): string =>
  `<g transform="translate(${x} ${y}) rotate(${PENCIL_TILT}) scale(${size})">` +
  fill(PALE, 'M0 0 L56 -24 L56 24Z') +
  fill(OVER, 'M0 0 L22 -9 L22 9Z') +
  slab(CANARY, 56, -24, 210, 48, 4) +
  slab(PALE, 262, -26, 22, 52, 4) +
  slab(RED, 282, -24, 40, 48, 14) +
  '</g>';
/** Where a hand holds a pencil whose point is at x, y: this far up it from the point. */
const upPencil = (x: number, y: number, far: number): readonly [number, number] => {
  const turn = (PENCIL_TILT * Math.PI) / 180;
  return [x + Math.cos(turn) * far, y + Math.sin(turn) * far];
};

const SHEET = slab(PAPER, 180, 40, 300, 360, 14);
/** What is on the sheet so far: a house and the sun. */
const SKETCH = disc(ORANGE, 420, 100, 28) + line(ORANGE, 12, 'M212 262 L212 204 L260 162 L308 204 L308 262 M246 262 L246 230 L272 230 L272 262');

// Is it mine? Two hands on the same pencil: his, nearer the point, and the robot's.
const [HIS_GRIP_X, HIS_GRIP_Y] = upPencil(430, 330, 70);
const [ITS_GRIP_X, ITS_GRIP_Y] = upPencil(430, 330, 220);
const sharing = scene(
  still(SHEET + SKETCH + line(ORANGE, 12, 'M196 264 L330 264 C376 264 408 296 430 330') + put(seated({ ...HIM, eyes: OPEN_EYES }, PALE, ''), 96, 486, 1.0, 'right') + put(ROBOT, 626, 524, 0.96)),
  moving(
    pencil(430, 330) +
      line(PALE, 30, `M150 340 L${HIS_GRIP_X - 8} ${HIS_GRIP_Y + 8}`) +
      disc(PAPER, HIS_GRIP_X, HIS_GRIP_Y, 26) +
      line(PALE, 26, `M578 404 L496 350 L${ITS_GRIP_X} ${ITS_GRIP_Y}`) +
      disc(OVER, 496, 350, 11) +
      disc(PALE, ITS_GRIP_X, ITS_GRIP_Y, 26) +
      disc(OVER, ITS_GRIP_X, ITS_GRIP_Y, 10),
    8,
    5,
    0.45
  )
);

// Mine: the same drawing, and he signs under it, alone.
const SIGNATURE = 'M214 352 C226 318 244 384 262 344 C278 310 292 378 310 350 C326 326 344 372 362 350 C374 336 386 352 398 350';
const [SIGN_GRIP_X, SIGN_GRIP_Y] = upPencil(410, 348, 100);
const signing = scene(
  still(
    SHEET +
      SKETCH +
      line(ORANGE, 12, 'M196 264 L464 264') +
      line(OVER, 11, SIGNATURE) +
      line(OVER, 8, 'M206 382 L420 382') +
      put(seated({ ...HIM, mouth: line(OVER, 8, 'M-38 -184 L-8 -184'), eyes: OPEN_EYES }, PALE, ''), 600, 486, 1.0)
  ),
  moving(pencil(410, 348) + line(PALE, 30, `M560 350 L${SIGN_GRIP_X + 10} ${SIGN_GRIP_Y + 6}`) + disc(PAPER, SIGN_GRIP_X, SIGN_GRIP_Y, 26), 10, 2, 1.1)
);

// Someone just starting: the ladder is there, but its first rungs are gone.
const BEGINNER: Look = { hair: 'tuft', hairInk: ORANGE, weight: 9, mouth: WORRIED, eyes: OPEN_EYES };
const climbing = scene(
  still(
    slab(OVER, 30, 430, 600, 10, 5) +
      slab(PALE, 470, 74, 180, 26, 8) +
      line(PALE, 16, 'M390 430 L390 56 M470 430 L470 56') +
      line(CANARY, 14, 'M390 96 L470 96 M390 146 L470 146 M390 196 L470 196') +
      // The rungs that are missing, on the ground.
      slab(CANARY, 506, 412, 90, 16, 7) +
      slab(CANARY, 516, 394, 90, 16, 7) +
      slab(CANARY, 500, 376, 90, 16, 7)
  ),
  moving(twinkle(572, 40, 0.7, CANARY), 0, 6, 0.4),
  moving(
    put(standing(BEGINNER, CANARY, arm(CANARY, 'M-34 -146 L-80 -236', -86, -250) + arm(CANARY, 'M38 -146 L62 -84', 64, -74)), 262, 430, 0.86, 'right'),
    0,
    8,
    0.9
  )
);

// And if nobody gets up it: the one at the top, gone grey, leaves with what he knows, and the ladder stays empty.
const GREY: Look = { ...HIM, hairInk: PALE, mouth: WORRIED, eyes: OPEN_EYES };
const SUITCASE = line(OVER, 9, 'M-92 -70 L-92 -86 L-56 -86 L-56 -70') + slab(CANARY, -124, -72, 100, 66, 10) + line(OVER, 8, 'M-124 -40 L-24 -40');
const leaving = scene(
  still(
    slab(OVER, 30, 430, 600, 10, 5) +
      slab(PALE, 176, 262, 464, 26, 8) +
      line(PALE, 16, 'M96 430 L96 214 M176 430 L176 214') +
      line(CANARY, 14, 'M96 246 L176 246 M96 296 L176 296') +
      // The rungs that are missing, on the ground.
      slab(CANARY, 216, 412, 90, 16, 7) +
      slab(CANARY, 226, 394, 90, 16, 7) +
      slab(CANARY, 210, 376, 90, 16, 7) +
      slab(ORANGE, 236, 176, 150, 18, 6) +
      slab(ORANGE, 250, 192, 14, 70, 4) +
      slab(ORANGE, 358, 192, 14, 70, 4) +
      put(LAPTOP, 311, 176, 0.62)
  ),
  moving(put(standing(GREY, ORANGE, arm(ORANGE, 'M-34 -146 L-72 -100', -74, -88) + arm(ORANGE, 'M38 -146 L62 -84', 64, -74)) + SUITCASE, 510, 262, 0.8, 'right'), 14, 0, 0.35)
);

// Who decided? A long table, the empty seats across it, and at the near side a big chair with its back to us.
const seat = (x: number): string => slab(PALE, x - 36, 116, 72, 100, 18);
const unseen = scene(
  still(
    [76, 203, 457, 584].map(seat).join('') +
      fill(PAPER, 'M70 206 L590 206 L650 306 L10 306Z') +
      slab(PALE, 10, 306, 640, 20, 4) +
      line(OVER, 9, 'M96 250 L150 250 M88 270 L142 270 M510 250 L564 250 M518 270 L572 270')
  ),
  moving(
    // Only the back of a head shows over it.
    disc(PAPER, 262, 122, 17) +
      disc(PAPER, 398, 122, 17) +
      slab(OVER, 266, 30, 128, 170, 62) +
      slab(ORANGE, 222, 158, 216, 200, 40) +
      line(OVER, 9, 'M256 216 L404 216 M256 300 L404 300') +
      slab(OVER, 196, 262, 32, 84, 14) +
      slab(OVER, 432, 262, 32, 84, 14) +
      slab(OVER, 318, 356, 24, 50, 4) +
      line(OVER, 18, 'M330 400 L252 426 M330 400 L408 426'),
    9,
    0,
    0.3
  )
);

export const SCENES: Readonly<Record<Picture, Scene>> = {
  sleeping,
  tugging,
  programmer,
  typing,
  replaced,
  asking,
  talking,
  fitting,
  crowd,
  vanishing,
  dismissed,
  stamping,
  eating,
  couple,
  family,
  picnic,
  making,
  proud,
  animating,
  merging,
  naming,
  voicing,
  polished,
  details,
  raining,
  offering,
  choosing,
  opened,
  weighing,
  wobbling,
  studio,
  running,
  turning,
  thinking,
  sharing,
  signing,
  climbing,
  leaving,
  unseen
};
