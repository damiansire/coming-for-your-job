// The things around the people, and her: the galaxy has no body, so when she does something in what he tells, it is a hand of
// loose stars that does it. It is the same hand that carries him.

import type { Point } from '../shapes';
import { CANARY, ORANGE, PALE, PAPER } from './cast';
import type { Cloth, Form, Pattern, Pen, RibbonMake, State } from './pen';
import { clamp, mix } from './time';

// ---------- Paths ----------

/** A box with round corners. */
export const box = (x: number, y: number, width: number, height: number, round = 0): string => {
  const r = Math.min(round, width / 2, height / 2);
  return `M${x + r} ${y} H${x + width - r} Q${x + width} ${y} ${x + width} ${y + r} V${y + height - r} Q${x + width} ${y + height} ${x + width - r} ${y + height} H${x + r} Q${x} ${y + height} ${x} ${y + height - r} V${y + r} Q${x} ${y} ${x + r} ${y}Z`;
};
export const disc = (x: number, y: number, r: number): string => `M${x - r} ${y} A${r} ${r} 0 1 0 ${x + r} ${y} A${r} ${r} 0 1 0 ${x - r} ${y}Z`;

/** Something straight, from one end to the other: a table, a leg of it, a shelf. */
export function bar(pen: Pen, id: string, from: Point, to: Point, half: number, cloth: Cloth, state?: State, make?: RibbonMake): void {
  pen.ribbon(id, [from, to], half, cloth, state, { cut: true, pieces: 3, ...make });
}

/** A place at some distance from another, that way, in degrees. */
export const from = ({ x, y }: Point, degrees: number, away: number): Point => {
  const angle = (degrees * Math.PI) / 180;
  return { x: x + Math.cos(angle) * away, y: y + Math.sin(angle) * away };
};
export const between = (a: Point, b: Point, share: number): Point => ({ x: mix(a.x, b.x, share), y: mix(a.y, b.y, share) });

// ---------- Hands, close enough to have fingers ----------

/** Loose stars, as bright as the rest of her. */
export const STARLIGHT: Cloth = { lit: 'paper', base: 'canary', shade: 'pale', flat: 0.62, flecks: { ink: 'pale', share: 0.3, size: 0.4 } };

export interface HandPose {
  /** The wrist. */
  readonly at: Point;
  /** Which way the fingers go, in degrees. */
  readonly turn: number;
  /** At size 1 it is some 90 units long. */
  readonly size: number;
  /** How closed each finger is, from the one next to the thumb, 0 to 1. One number is for all. */
  readonly curl: number | readonly [number, number, number, number];
  /** How far the thumb is from the hand, 0 to 1. */
  readonly thumb?: number;
  /** The thumb is on the other side. */
  readonly flip?: boolean;
  /** How far apart the fingers are, 0 to 1. Seen from the side they are one behind the other. */
  readonly spread?: number;
  /** Open upwards and seen from the side: the thumb is over the palm, where the fingers close. */
  readonly cupped?: boolean;
  /** Where the arm comes from. */
  readonly arm?: readonly Point[];
  /** Draws what it holds, over its fingers and under its thumb. */
  readonly holds?: () => void;
}

const FINGERS = [
  { y: -12.5, half: 5.6, bones: [17, 14, 11] },
  { y: -4.2, half: 5.8, bones: [19, 15, 12] },
  { y: 4.4, half: 5.6, bones: [17, 14, 11] },
  { y: 12.4, half: 4.9, bones: [13, 10, 9] }
] as const;
/** How much each joint closes when the finger does, from the knuckle out, in radians. */
const CLOSES = [0.95, 1.25, 0.8] as const;

type Shape = Pick<HandPose, 'at' | 'turn' | 'size' | 'curl' | 'flip' | 'spread'>;

/** A place on the hand: this far from the wrist and this much to the side, the thumb being on the side below zero. */
export function onHand({ at, turn, size, flip = false }: Pick<HandPose, 'at' | 'turn' | 'size' | 'flip'>, along: number, aside: number): Point {
  const angle = (turn * Math.PI) / 180;
  const across = flip ? -aside : aside;
  return { x: at.x + (Math.cos(angle) * along - Math.sin(angle) * across) * size, y: at.y + (Math.sin(angle) * along + Math.cos(angle) * across) * size };
}

/** The joints of every finger, from the knuckle to the tip. */
function fingersOf(pose: Shape): readonly (readonly Point[])[] {
  const { turn, size, curl, flip = false, spread = 1 } = pose;
  const side = flip ? -1 : 1;
  return FINGERS.map((finger, index) => {
    const closed = typeof curl === 'number' ? curl : (curl[index] ?? 0);
    const points = [onHand(pose, 26, finger.y * 0.8), onHand(pose, 39 - Math.abs(finger.y) * 0.22, finger.y * mix(0.45, 1, spread))];
    let goes = (turn * Math.PI) / 180 + ((finger.y / 12.5) * 0.16 * spread + 0.02) * side;
    finger.bones.forEach((bone, joint) => {
      goes += closed * (CLOSES[joint] ?? 0) * side;
      const last = points.at(-1) ?? pose.at;
      points.push({ x: last.x + Math.cos(goes) * bone * size, y: last.y + Math.sin(goes) * bone * size });
    });
    return points;
  });
}
/** Where the tip of its first finger is. */
export const tipOf = (pose: Shape): Point => fingersOf(pose)[0]?.at(-1) ?? pose.at;

/** Draws a hand and says where the tip of its first finger is. */
export function hand(pen: Pen, id: string, pose: HandPose, cloth: Cloth, state: State = {}, sleeve?: Cloth | Pattern): Point {
  const { size, thumb = 0.5, cupped = false, arm, holds } = pose;
  const place = (along: number, aside: number): Point => onHand(pose, along, aside);
  if (arm !== undefined) pen.ribbon(`${id}.arm`, [...arm, place(2, 0)], (along) => size * mix(sleeve === undefined ? 22 : 19, 13.5, along), sleeve ?? cloth, state, { pieces: 12 });
  // The fingers farthest from the thumb go first, so the others are over them when they close.
  const fingers = fingersOf(pose);
  for (let index = fingers.length - 1; index >= 0; index -= 1) {
    const points = fingers[index];
    const half = FINGERS[index]?.half ?? 5;
    if (points !== undefined) pen.ribbon(`${id}.finger-${index}`, points, (along) => size * half * mix(1.06, 0.82, along), cloth, state, { joint: 0.6, pieces: 12 });
  }
  pen.ribbon(`${id}.palm`, [place(-2, 0), place(16, 0), place(32, 0)], (along) => size * mix(13, 17.5, clamp(along * 1.4)), cloth, state, { pieces: 6, close: true });
  holds?.();
  const side = cupped ? 1 : -1;
  pen.ribbon(`${id}.thumb`, [place(8, side * 10), place(24, side * mix(15, 25, thumb)), place(39, side * mix(13, 33, thumb))], (along) => size * mix(7, 5.2, along), cloth, state, { pieces: 8 });
  return tipOf(pose);
}

const withoutArm = ({ at, turn, size, curl, thumb = 0.5, flip = false, spread = 1, cupped = false, holds }: HandPose): HandPose => ({ at, turn, size, curl, thumb, flip, spread, cupped, ...(holds === undefined ? {} : { holds }) });

/** Her hand. What is behind the wrist is lost among the stars it comes from. */
export function herHand(pen: Pen, id: string, pose: HandPose, seconds: number, state: State = {}): Point {
  const { at, turn, size, arm = [] } = pose;
  const back = arm[0] ?? from(at, turn + 180, 120 * size);
  const count = 90;
  pen.specks(`${id}.trail`, count, (index) => {
    const roll = Math.abs(Math.sin(index * 12.9898) * 43758.5453) % 1;
    const other = Math.abs(Math.sin(index * 78.233) * 12543.123) % 1;
    const along = (roll + seconds * 0.16) % 1;
    const wide = mix(46, 13, along) * size;
    const middle = between(back, at, along);
    const aside = (other - 0.5) * 2 * wide;
    const goes = Math.atan2(at.y - back.y, at.x - back.x);
    const shown = (state.shown ?? 1) * (1 - (state.blown ?? 0)) * Math.sin(Math.PI * clamp(along * 1.15));
    return {
      x: middle.x - Math.sin(goes) * aside + Math.sin(seconds * 1.3 + index) * 3,
      y: middle.y + Math.cos(goes) * aside + Math.cos(seconds * 1.1 + index * 2) * 3,
      size: mix(0.7, 1.9, other) * shown,
      ink: index % 3 === 0 ? 'canary' : index % 3 === 1 ? 'paper' : 'pale'
    };
  });
  const arm0 = [between(back, at, 0.28), between(back, at, 0.62), from(at, turn, 2 * size)];
  pen.ribbon(`${id}.arm`, arm0, (along) => size * mix(24, 13.5, along), (along) => ({ ...STARLIGHT, there: clamp(along * 1.5) }), { loose: 1.5, ...state }, { pieces: 12 });
  return hand(pen, id, { ...withoutArm(pose) }, STARLIGHT, { loose: 1.5, ...state });
}

// ---------- Things ----------

const SCREEN: Cloth = { lit: 'over', base: 'over', shade: 'over', flat: 0.1 };
const code = (ink: 'canary' | 'paper' | 'orange' | 'pale'): Cloth => ({ lit: ink, base: ink, shade: ink, flat: 0.7 });

/** Open, seen from the front. */
export const LAPTOP: Form = {
  box: { left: -80, top: -84, width: 160, height: 100 },
  pieces: [
    { d: box(-58, -82, 116, 82, 8), cloth: PAPER, round: 4 },
    { d: box(-49, -74, 98, 62, 3), cloth: SCREEN, round: 0 },
    { d: box(-38, -64, 34, 7, 3) + box(-28, -34, 42, 7, 3), cloth: code('canary'), round: 0 },
    { d: box(-28, -49, 56, 7, 3), cloth: code('paper'), round: 0 },
    { d: 'M-74 0 H74 L78 9 Q78 14 72 14 H-72 Q-78 14 -78 9Z', cloth: PALE, round: 4 }
  ]
};

/** Seen from the side: the keys towards whoever types, and the screen up from the other end. */
export function sideLaptop(pen: Pen, id: string, hinge: Point, facing: 1 | -1, size = 1, open = 1, state?: State): { readonly screen: Point; readonly keys: Point } {
  const keys = { x: hinge.x + facing * 74 * size, y: hinge.y };
  const angle = ((-90 - mix(-86, 16, open) * facing) * Math.PI) / 180;
  const top = { x: hinge.x + Math.cos(angle) * 72 * size, y: hinge.y - 4 * size + Math.sin(angle) * 72 * size };
  pen.ribbon(`${id}.lid`, [{ x: hinge.x, y: hinge.y - 3 * size }, top], 4.4 * size, PAPER, state, { pieces: 3 });
  pen.ribbon(`${id}.base`, [hinge, keys], 4.6 * size, PALE, state, { pieces: 3 });
  return { screen: between(hinge, top, 0.6), keys: { x: mix(hinge.x, keys.x, 0.62), y: hinge.y - 6 * size } };
}

const GOURD: Form = {
  box: { left: -28, top: -34, width: 56, height: 64 },
  pieces: [
    { d: 'M-17 -28 C-24 -18 -28 -8 -26 6 C-24 20 -13 28 0 28 C13 28 24 20 26 6 C28 -8 24 -18 17 -28Z', cloth: { lit: 'paper', base: 'paper', shade: 'orange', least: 0.36 } },
    { d: 'M-24 -13 C-12 -7 12 -7 24 -13 L25 -7 C12 0 -12 0 -25 -7Z', cloth: ORANGE, round: 2 },
    { d: 'M-18 -29 A18 5.4 0 1 0 18 -29 A18 5.4 0 1 0 -18 -29Z', cloth: { lit: 'over', base: 'over', shade: 'over' }, round: 0 }
  ],
  fine: 1.2
};

const THERMOS: Form = {
  box: { left: -24, top: -64, width: 48, height: 124 },
  pieces: [
    { d: box(-20, -36, 40, 94, 8), cloth: { lit: 'orange', base: 'red', shade: 'red', least: 0.34 }, round: 9 },
    { d: box(-20, -16, 40, 9), cloth: PAPER, round: 0 },
    { d: box(-14, -50, 28, 15, 4), cloth: PALE, round: 4 },
    { d: 'M-8 -62 H8 L12 -49 H-12Z', cloth: { lit: 'over', base: 'over', shade: 'over' }, round: 0 }
  ],
  fine: 1.1
};
/** What the water comes out of. Says where from, which is what turns. */
export function thermos(pen: Pen, { x, y }: Point, size: number, turn = 0): Point {
  const angle = (turn * Math.PI) / 180;
  pen.form('thermos', THERMOS, { x, y, size, turn });
  return { x: x + Math.sin(angle) * 62 * size, y: y - Math.cos(angle) * 62 * size };
}

/** The gourd, the leaves in it and its straw. */
export function mate(pen: Pen, at: Point, size: number, turn = 0): void {
  const angle = (turn * Math.PI) / 180;
  const on = (x: number, y: number): Point => ({ x: at.x + (x * Math.cos(angle) - y * Math.sin(angle)) * size, y: at.y + (x * Math.sin(angle) + y * Math.cos(angle)) * size });
  pen.form('gourd', GOURD, { ...at, size, turn });
  pen.ribbon('leaves', [on(-12.5, -29), on(9, -30)], Math.max(1.6, 2.3 * size), CANARY, {}, { pieces: 4 });
  bar(pen, 'straw', on(3, -28), on(18, -61), Math.max(1.9, 1.9 * size), PALE);
}

/** Steam, or smoke: threads that go up and are gone. */
export function steam(pen: Pen, id: string, { x, y }: Point, seconds: number, size = 1, shown = 1): void {
  [-1, 0, 1].forEach((side) => {
    const up = Array.from({ length: 6 }, (_, step) => {
      const high = step / 5;
      return { x: x + (side * 11 + Math.sin(high * 5 - seconds * 2.2 + side * 1.7) * 7 * high) * size, y: y - high * 62 * size };
    });
    const at = (seconds * 0.42 + side * 0.31 + 1) % 1.5;
    pen.line(`${id}-${side + 1}`, up, { ink: 'paper', size: 1.5 * size, apart: 5 * size, from: clamp(at - 0.5), until: shown < 0.05 ? 0 : clamp(at) });
  });
}

/** A stroke of light for a line of code: how long, and what colour. */
export const CODE_LINES = [
  { indent: 0, long: 58, ink: 'canary' },
  { indent: 1, long: 74, ink: 'paper' },
  { indent: 1, long: 40, ink: 'orange' },
  { indent: 2, long: 62, ink: 'paper' },
  { indent: 1, long: 30, ink: 'canary' },
  { indent: 0, long: 22, ink: 'pale' },
  { indent: 0, long: 66, ink: 'canary' },
  { indent: 1, long: 48, ink: 'paper' }
] as const;
