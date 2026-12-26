// The people the stars draw. A body is worked out from what holds it: where its hips are, where its feet are planted and what
// its hands are on. Knees and elbows follow. The head is a ball with a face on it, so it can turn, nod and look.
//
// Sizes are those of someone of size 1, who is some 300 scene units tall.

import type { Point } from '../shapes';
import type { Cloth, Pattern, Pen, State } from './pen';
import { clamp, mix } from './time';

// ---------- What things are made of ----------

export const SKIN: Cloth = { lit: 'paper', base: 'paper', shade: 'orange', gain: 1.3, least: 0.36 };
export const PAPER: Cloth = { lit: 'paper', base: 'paper', shade: 'pale', least: 0.3 };
export const PALE: Cloth = { lit: 'paper', base: 'pale', shade: 'pale', least: 0.24 };
export const CANARY: Cloth = { lit: 'paper', base: 'canary', shade: 'orange', least: 0.3 };
export const ORANGE: Cloth = { lit: 'canary', base: 'orange', shade: 'orange', least: 0.3 };
export const DARK: Cloth = { lit: 'over', base: 'over', shade: 'over' };
export const RED: Cloth = { lit: 'orange', base: 'red', shade: 'red', least: 0.3 };

export type Hair = 'his' | 'long' | 'tuft' | 'pigtails' | 'short' | 'bun' | 'old';

/** Who somebody is. */
export interface Look {
  readonly hair: Hair;
  readonly hairCloth: Cloth;
  readonly shirt: Cloth;
  readonly legs: Cloth;
  readonly shoes: Cloth;
  /** How far down the arm the sleeve goes, 0 to 1. */
  readonly sleeve: number;
  /** How big the head is for the body. Children have more of it. */
  readonly head?: number;
  /** A skirt, and how long. */
  readonly skirt?: number;
  readonly beard?: boolean;
  /** What the face and the hands are made of, for who is not made of flesh. */
  readonly skin?: Cloth;
}

export const HIM: Look = { hair: 'his', hairCloth: DARK, shirt: PALE, legs: DARK, shoes: PAPER, sleeve: 0.86 };
export const HER: Look = { hair: 'long', hairCloth: ORANGE, shirt: CANARY, legs: SKIN, shoes: ORANGE, sleeve: 0.42, skirt: 1 };
export const BOY: Look = { hair: 'tuft', hairCloth: DARK, shirt: ORANGE, legs: DARK, shoes: PAPER, sleeve: 0.4, head: 1.24 };
export const GIRL: Look = { hair: 'pigtails', hairCloth: ORANGE, shirt: PALE, legs: SKIN, shoes: CANARY, sleeve: 0.4, head: 1.24, skirt: 0.8 };
export const MASTER: Look = { hair: 'old', hairCloth: PAPER, shirt: ORANGE, legs: DARK, shoes: DARK, sleeve: 0.8 };
/** His mom. PALE has the colour of the skin where the light gets to it, and her hair has to look like hair. */
export const MOM: Look = { hair: 'bun', hairCloth: { lit: 'pale', base: 'pale', shade: 'pale', least: 0.3 }, shirt: RED, legs: DARK, shoes: CANARY, sleeve: 0.6 };
/** Who used to sit next to him, whoever animates, and whoever used to ask him how much longer. */
export const COWORKER: Look = { hair: 'short', hairCloth: ORANGE, shirt: RED, legs: DARK, shoes: PAPER, sleeve: 0.5 };
export const ANIMATOR: Look = { hair: 'bun', hairCloth: ORANGE, shirt: CANARY, legs: DARK, shoes: PAPER, sleeve: 0.5 };
export const MANAGER: Look = { hair: 'short', hairCloth: CANARY, shirt: PAPER, legs: DARK, shoes: DARK, sleeve: 0.92, beard: true };

// ---------- The head ----------

export interface Face {
  /** How open the eyes are, 0 to 1. Two numbers are for one that winks, the one on the left first. */
  readonly eyes?: number | readonly [number, number];
  /** Where they look, -1 to 1 each way. */
  readonly look?: Point;
  /** -1 is worried, 1 is angry. */
  readonly brow?: number;
  /** How high the brows are, -1 to 1. */
  readonly raise?: number;
  /** -1 is sad, 1 is a smile. */
  readonly smile?: number;
  /** How open the mouth is, 0 to 1. */
  readonly mouth?: number;
  /** How far out the tip of the tongue is, from so much care: 0 to 1. */
  readonly tongue?: number;
}

export interface HeadPose {
  /** The middle of the head, and its radius. */
  readonly at: Point;
  readonly r: number;
  /** Which way it faces: -1 is all the way to the left, 0 is to whoever looks, 1 is all the way to the right, 2 is away. */
  readonly turn?: number;
  /** In degrees. Down is more. */
  readonly nod?: number;
  /** In degrees, to its side. */
  readonly tilt?: number;
  /** What the wind does to the hair, -1 to 1. */
  readonly wind?: number;
}

interface Spot extends Point {
  readonly z: number;
}

const QUARTER = Math.PI / 2;
const radians = (degrees: number): number => (degrees * Math.PI) / 180;
/** Half of the width of the head at each share of its height, in radii: a skull and, under it, a narrower jaw. */
const JAW = 0.64;
const SKULL_UP = 0.12;
const JAW_DOWN = 0.56;
const TALL = 1.14;

const STUBBLE: Cloth = { ...SKIN, flecks: { ink: 'pale', share: 0.34, size: 0.5 } };
const HAIR_LINE = -0.5;
/** What is on the face stays this far in from the edge of the head. */
const FEATURES = 0.88;

/** A place on the face, seen from the front, taken to where it is once the head has turned. */
function turned({ x, y, z }: Spot, turn: number, nod: number): Spot {
  const down = y * Math.cos(nod) + z * Math.sin(nod);
  const out = z * Math.cos(nod) - y * Math.sin(nod);
  return { x: x * Math.cos(turn) + out * Math.sin(turn), y: down, z: out * Math.cos(turn) - x * Math.sin(turn) };
}
/** The other way around: what of the head is at a place one sees. */
function unturned({ x, y, z }: Spot, turn: number, nod: number): Spot {
  const across = x * Math.cos(turn) - z * Math.sin(turn);
  const out = x * Math.sin(turn) + z * Math.cos(turn);
  return { x: across, y: y * Math.cos(nod) - out * Math.sin(nod), z: out * Math.cos(nod) + y * Math.sin(nod) };
}

const isHair = ({ x, y, z }: Spot, hair: Hair): boolean => {
  if (hair === 'old') return z < 0.05 && y > -0.35 && y < 0.5;
  const line = hair === 'long' || hair === 'bun' ? -0.5 + 0.55 * x * x : HAIR_LINE + 0.3 * x * x;
  if (z > 0.12) return y < line;
  if (hair === 'long') return y < 0.72;
  // Down to the ear on the side, and further down the nape.
  return y < (z < -0.4 ? 0.6 : z < -0.12 ? 0.46 : 0.1);
};

export function head(pen: Pen, id: string, { at, r, turn = 0, nod = 0, tilt = 0, wind = 0 }: HeadPose, look: Look, face: Face = {}, state: State = {}): void {
  const { hair, hairCloth, skin: flesh = SKIN } = look;
  const yaw = turn * QUARTER;
  const pitch = radians(nod);
  const lean = radians(tilt);
  const up = { x: Math.sin(lean), y: -Math.cos(lean) };
  const right = { x: Math.cos(lean), y: Math.sin(lean) };
  const from = (across: number, down: number): Point => ({ x: at.x + (right.x * across - up.x * down) * r, y: at.y + (right.y * across - up.y * down) * r });
  const on = (spot: Spot): Spot => {
    const seen = turned(spot, yaw, pitch);
    return { ...from(seen.x * FEATURES, seen.y * TALL), z: seen.z };
  };
  const facing = Math.sin(yaw);
  const much = Math.abs(facing);

  // Hair that falls: behind the head, or over it when it is seen from behind.
  const mane = (): void => {
    if (hair !== 'long') return;
    const root = from(-facing * 0.42, -0.3);
    const mid = from(-facing * 0.78 - wind * 0.12, 0.62);
    const tip = from(-facing * 0.74 - wind * 0.42, 1.66);
    pen.ribbon(`${id}.mane`, [root, mid, tip], (along) => r * (along < 0.5 ? 0.86 - (0.3 * much * along) / 0.5 : mix(0.86 - 0.3 * much, 0.3, (along - 0.5) * 2)), hairCloth, state, { pieces: 10 });
  };
  const isAway = Math.cos(yaw) < -0.2;
  if (!isAway) mane();
  if (hair === 'pigtails') {
    for (const [name, x] of [['a', -1], ['b', 1]] as const) {
      const tie = on({ x: x * 0.94, y: -0.18, z: -0.3 });
      pen.ribbon(`${id}.tail-${name}`, [tie, { x: tie.x + (x * 0.34 - wind * 0.2) * r, y: tie.y + 0.1 * r }, { x: tie.x + (x * 0.42 - wind * 0.5) * r, y: tie.y + 0.62 * r }], (along) => r * mix(0.24, 0.13, along), hairCloth, state, { pieces: 6 });
    }
  }
  if (hair === 'bun') {
    const bun = on({ x: 0, y: -0.72, z: -0.72 });
    pen.ribbon(`${id}.bun`, [bun, { x: bun.x, y: bun.y - 0.01 }], r * 0.36, hairCloth, state, { pieces: 3 });
  }
  const ears = [-1, 1].map((x) => ({ x, seen: on({ x: x * 0.98, y: 0.1, z: -0.12 }) }));
  const ear = ({ x, seen }: { readonly x: number; readonly seen: Spot }): void =>
    pen.ribbon(`${id}.ear-${x < 0 ? 'a' : 'b'}`, [{ x: seen.x + up.x * r * 0.08, y: seen.y + up.y * r * 0.08 }, { x: seen.x - up.x * r * 0.08, y: seen.y - up.y * r * 0.08 }], r * 0.15, flesh, state, { pieces: 3 });
  for (const one of ears) if (one.seen.z <= 0.2) ear(one);

  // The skull and the jaw are one shape. What is hair and what is face depends on which way it looks.
  const skull = from(0, -SKULL_UP);
  const jaw = from(facing * 0.16, JAW_DOWN);
  const long = Math.hypot(jaw.x - skull.x, jaw.y - skull.y);
  const total = r + long + r * JAW;
  const skin: Pattern = (along, across) => {
    const y = clamp((along * total - r * (1 + SKULL_UP)) / (r * TALL), -1, 1);
    const round = Math.sqrt(1 - y * y);
    const x = across * round;
    const spot = unturned({ x, y, z: Math.sqrt(Math.max(0, 1 - x * x - y * y)) }, yaw, pitch);
    if (isHair(spot, hair)) return hairCloth;
    if (look.beard === true && spot.z > -0.2 && spot.y > 0.34 - 0.14 * Math.abs(spot.x)) return STUBBLE;
    return flesh;
  };
  pen.ribbon(`${id}.head`, [skull, jaw], (along) => r * mix(1, JAW, along * along * (3 - 2 * along)), skin, state, { pieces: 8, fine: 1.25 });
  for (const one of ears) if (one.seen.z > 0.2) ear(one);

  if (isAway) mane();

  // The hair has a body of its own, over the skull and out of it.
  if (hair !== 'old') {
    // From one ear to the other, always the same way, so it goes round with the head instead of jumping to the other side.
    const front = mix(96, 46, much);
    const back = mix(96, hair === 'long' ? 118 : 132, much);
    const [start, end] = facing < 0 ? [-front, back] : [-back, front];
    const thick = hair === 'long' || hair === 'bun' ? 0.15 : 0.17;
    const arc = Array.from({ length: 7 }, (_, step) => {
      const angle = radians(mix(start, end, step / 6) + nod * 0.6 * facing);
      return from(Math.sin(angle) * 0.97, -SKULL_UP - Math.cos(angle) * 0.97);
    });
    pen.ribbon(`${id}.hair`, arc, (along) => r * thick * (0.35 + 0.65 * Math.sin(Math.PI * (0.1 + along * 0.8))), hairCloth, state, { pieces: 16, close: true });
    if (hair === 'his' || hair === 'tuft') {
      const root = from(facing * 0.36, -1.06);
      // It falls to the front, and over to the other side when the head turns.
      const side = clamp(facing * 4, -1, 1);
      const out = hair === 'his' ? { x: 0.34, y: -0.2 } : { x: -0.1, y: -0.38 };
      const lift = { x: root.x + (side * out.x * 0.5 - wind * 0.1) * r, y: root.y + out.y * 0.9 * r };
      const tip = { x: root.x + (side * out.x - wind * 0.34) * r, y: root.y + out.y * r * 0.9 };
      pen.ribbon(`${id}.quiff`, [from(facing * 0.1, -1), lift, tip], (along) => r * mix(0.2, 0.05, along), hairCloth, state, { pieces: 6, close: true });
    }
  }

  // The face, over all of it. What has turned away is not drawn.
  const { eyes = 1, look: gaze = { x: 0, y: 0 }, brow = 0, raise = 0, smile = 0.2, mouth = 0, tongue } = face;
  const isUp = (state.shown ?? 1) > 0.85 && (state.blown ?? 0) < 0.1;
  const weight = r * 0.032;
  const eyeSize = r * 0.092;
  for (const [name, x] of [['a', -1], ['b', 1]] as const) {
    const socket = on({ x: x * 0.35, y: 0.06, z: 0.93 });
    const isSeen = isUp && socket.z > 0.3;
    const thin = clamp((socket.z - 0.3) / 0.4, 0.55, 1);
    const open = clamp(typeof eyes === 'number' ? eyes : x < 0 ? eyes[0] : eyes[1]);
    const eye = on({ x: x * 0.35 + gaze.x * 0.08 * thin, y: 0.06 + gaze.y * 0.07 + (1 - open) * 0.03, z: 0.93 });
    pen.dot(`${id}.eye-${name}`, eye.x, eye.y, isSeen && open > 0.22 ? eyeSize * mix(0.72, 1, open) : 0, 'over');
    // The upper lid goes over the eye and comes down with it.
    const lidAt = (out: number): Spot => on({ x: x * 0.35 + out * thin, y: mix(0.09, -0.03, open) + (open < 0.22 ? 0.05 * (1 - (out / 0.17) ** 2) : 0), z: 0.93 });
    pen.line(`${id}.lid-${name}`, [lidAt(-0.17), lidAt(-0.06), lidAt(0.06), lidAt(0.17)], { ink: 'over', size: isSeen ? weight * 0.9 : 0, apart: weight * 1.7 });
    const browAt = (out: number): Spot => on({ x: x * out, y: -0.25 - raise * 0.1 + (out < 0.35 ? brow * 0.1 : -brow * 0.05), z: 0.9 });
    pen.line(`${id}.brow-${name}`, [browAt(0.54), browAt(0.36), browAt(0.18)], { ink: 'over', size: isSeen ? weight * 1.3 : 0, apart: weight * 2.2 });
  }
  const nose = [on({ x: 0, y: 0.08, z: 1 }), on({ x: 0, y: 0.25, z: 1.12 }), on({ x: 0, y: 0.29, z: 0.97 })];
  pen.line(`${id}.nose`, nose, { ink: 'orange', size: isUp && (nose[0]?.z ?? 0) > -0.05 ? weight : 0, apart: weight * 2 });
  const lips = [-0.24, -0.12, 0, 0.12, 0.24].map((x) => on({ x, y: 0.56 + smile * (0.08 - ((x * x) / 0.0576) * 0.15), z: 0.82 }));
  const middle = on({ x: 0, y: 0.56, z: 0.84 });
  const isTalking = isUp && mouth > 0.12 && middle.z > 0.1;
  pen.ribbon(
    `${id}.mouth`,
    [on({ x: -0.11, y: 0.56, z: 0.83 }), on({ x: 0.11, y: 0.56, z: 0.83 })],
    isTalking ? r * mix(0.05, 0.17, mouth) : 0.05,
    { lit: 'over', base: 'over', shade: 'over', flat: 0 },
    isTalking ? {} : { shown: 0 },
    { pieces: 3, fine: 2 }
  );
  if (tongue !== undefined) {
    const out = on({ x: 0.17, y: 0.6, z: 0.84 });
    pen.ribbon(`${id}.tongue`, [out, { x: out.x + r * 0.05 * tongue, y: out.y + r * (0.01 + 0.08 * tongue) }], r * 0.08 * tongue, RED, isUp && tongue > 0.1 ? {} : { shown: 0 }, { pieces: 3, close: true, fine: 1.6 });
  }
  pen.line(`${id}.lips`, lips, { ink: 'over', size: isUp && !isTalking && middle.z > 0.1 ? weight : 0, apart: weight * 2 });
}

// ---------- The body ----------

/** What one arm or one leg does: where its hand or its foot is, and to which side it bends. */
export interface Reach extends Point {
  readonly bend?: Point;
  /** How the hand turns on the wrist, or the foot on the ankle, in degrees. */
  readonly turn?: number;
}

export interface Stance {
  /** The middle of the hips. */
  readonly at: Point;
  readonly size?: number;
  /** Which way the body faces, like a head. */
  readonly turn?: number;
  /** How far it leans to its front, in degrees. */
  readonly lean?: number;
  /** How bent its back is, 0 to 1. */
  readonly hunch?: number;
  /** The head, from how the body is. */
  readonly head?: Omit<HeadPose, 'at' | 'r'>;
  readonly face?: Face;
  /** The arm and the leg on this side of the body, and the ones on the other. Without a place they hang. */
  readonly near?: Reach;
  readonly far?: Reach;
  readonly nearFoot?: Reach;
  readonly farFoot?: Reach;
}

export interface Body {
  readonly size: number;
  readonly neck: Point;
  readonly chest: Point;
  readonly headAt: Point;
  readonly headR: number;
  readonly near: { readonly shoulder: Point; readonly elbow: Point; readonly hand: Point };
  readonly far: { readonly shoulder: Point; readonly elbow: Point; readonly hand: Point };
  farArm(): void;
  nearArm(): void;
  farLeg(): void;
  nearLeg(): void;
  legs(): void;
  torso(): void;
  head(): void;
  /** Everything, from the back to the front. */
  all(): void;
}

/** Of someone of size 1. */
const BONES = { thigh: 50, shin: 50, foot: 11, spine: 76, neck: 4, head: 48, upper: 45, fore: 42, shoulders: 29, hips: 12 } as const;
/** How soon a joint is as bent as it can be, once it points to a side: one over the share of the way there. */
const FULLY_BENT = 3;
/** A hand or a foot closer than this share of its limb is in front of where the limb starts. */
const IN_FRONT = 0.6;
/** How high the hips of someone who stands are. */
export const STANDING = 109;

/**
 * Where the joint between two bones goes, and where they end if the place is out of their reach. They are not flat on the
 * drawing: a hand that passes close to its shoulder passes in front of it, and an arm that points the way it bends has its
 * elbow towards whoever looks. That way a joint goes from one side to the other instead of being here and then there.
 */
function joined(from: Point, to: Point, first: number, second: number, bend: Point): { readonly joint: Point; readonly end: Point } {
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  const flat = Math.hypot(dx, dy);
  const wanted = Math.max(flat, (first + second) * IN_FRONT);
  const away = Math.min(wanted, first + second - 0.2);
  const [goX, goY, goZ] = [dx / wanted, dy / wanted, Math.sqrt(Math.max(0, 1 - (flat / wanted) ** 2))];
  const along = (first * first - second * second + away * away) / (2 * away);
  const aside = Math.sqrt(Math.max(0, first * first - along * along));
  // Where it bends to, without what goes the same way as the hand.
  const strong = Math.max(1e-4, Math.hypot(bend.x, bend.y));
  const [bendX, bendY] = [bend.x / strong, bend.y / strong];
  const shared = bendX * goX + bendY * goY;
  const [outX, outY] = [bendX - shared * goX, bendY - shared * goY];
  const long = Math.hypot(outX, outY, shared * goZ);
  const out = (aside * Math.min(1, long * FULLY_BENT)) / Math.max(1e-4, long);
  return {
    joint: { x: from.x + goX * along + outX * out, y: from.y + goY * along + outY * out },
    end: { x: from.x + goX * away, y: from.y + goY * away }
  };
}

export function body(pen: Pen, id: string, stance: Stance, look: Look, state: State = {}): Body {
  const { at, size = 1, turn = 0.4, lean = 0, hunch = 0, face } = stance;
  const facing = turn < 0 ? -1 : 1;
  const much = Math.abs(turn);
  const open = Math.cos(clamp(much) * QUARTER * 0.86);
  const angle = radians(lean) * facing;
  const up = { x: Math.sin(angle), y: -Math.cos(angle) };
  const right = { x: Math.cos(angle), y: Math.sin(angle) };
  const from = (across: number, high: number, origin: Point = at): Point => ({ x: origin.x + (right.x * across + up.x * high) * size, y: origin.y + (right.y * across + up.y * high) * size });
  const middle = from(-facing * hunch * 13, BONES.spine * 0.52);
  const neck = from(facing * hunch * 17, BONES.spine - hunch * 9);
  const chest = { x: mix(middle.x, neck.x, 0.72), y: mix(middle.y, neck.y, 0.72) };

  const headR = BONES.head * size * (look.head ?? 1);
  const own = stance.head ?? {};
  const headTilt = (own.tilt ?? 0) + lean * facing * 0.45;
  const nod = own.nod ?? 0;
  const headAt = {
    x: neck.x + (up.x * 0.55 + Math.sin(radians(headTilt)) * 0.45) * (headR * 1.18 + BONES.neck * size) + facing * (hunch * 7 + nod * 0.12) * size,
    y: neck.y - Math.cos(radians(headTilt)) * (headR * 1.18 + BONES.neck * size) + Math.max(0, nod) * 0.1 * size
  };

  const down = { x: -facing * 0.55, y: 1 };
  const arm = (side: 1 | -1, reach: Reach | undefined): { readonly shoulder: Point; readonly elbow: Point; readonly hand: Point; readonly turn: number } => {
    const shoulder = from(side * facing * BONES.shoulders * open * (1 - hunch * 0.12), -11, neck);
    const hangs = { x: shoulder.x + side * facing * 5 * size * open + facing * 5 * size, y: shoulder.y + 82 * size };
    const { joint, end } = joined(shoulder, reach ?? hangs, BONES.upper * size, BONES.fore * size, reach?.bend ?? down);
    return { shoulder, elbow: joint, hand: end, turn: reach?.turn ?? 0 };
  };
  const near = arm(-1, stance.near);
  const far = arm(1, stance.far);

  const leg = (side: 1 | -1, reach: Reach | undefined): { readonly hip: Point; readonly knee: Point; readonly foot: Point; readonly turn: number } => {
    const hip = from(side * facing * BONES.hips * mix(1, open, 0.8), 2);
    const stands = { x: at.x + side * facing * 14 * size * mix(1, open, 0.7), y: at.y + (STANDING - BONES.foot) * size };
    const { joint, end } = joined(hip, reach ?? stands, BONES.thigh * size, BONES.shin * size, reach?.bend ?? { x: facing, y: -0.15 });
    return { hip, knee: joint, foot: end, turn: reach?.turn ?? 0 };
  };
  const nearLeg = leg(-1, stance.nearFoot);
  const farLeg = leg(1, stance.farFoot);

  const thin = 1 - 0.2 * clamp(much);
  const { sleeve, skin: flesh = SKIN } = look;
  const drawArm = (name: string, { shoulder, elbow, hand, turn: twist }: ReturnType<typeof arm>): void => {
    const dress: Pattern = (along) => (along < sleeve ? look.shirt : flesh);
    pen.ribbon(`${id}.${name}`, [shoulder, elbow, hand], (along) => size * mix(13, 9.6, along), dress, state, { joint: 0.5, pieces: 12 });
    // The hand goes on from the arm. Of one that points to whoever looks there is only the fist, and that is how it turns around.
    const goes = Math.atan2(hand.y - elbow.y, hand.x - elbow.x) + radians(twist);
    const long = Math.min(1, (Math.hypot(hand.x - elbow.x, hand.y - elbow.y) / (BONES.fore * size)) * 1.3);
    const go = { x: Math.cos(goes) * long, y: Math.sin(goes) * long };
    const thumb = { x: go.y * facing, y: -go.x * facing };
    const palm = (along: number, aside: number): Point => ({ x: hand.x + (go.x * along + thumb.x * aside) * size, y: hand.y + (go.y * along + thumb.y * aside) * size });
    pen.ribbon(`${id}.${name}-hand`, [palm(3, 0), palm(9, 0), palm(16, -1)], (along) => size * mix(9.4, 6, along * along), flesh, state, { pieces: 5, fine: 1.2 });
    pen.ribbon(`${id}.${name}-thumb`, [palm(5, 5), palm(11, 9.5)], size * 3, flesh, state, { pieces: 3, close: true, fine: 1.2 });
  };
  const drawLeg = (name: string, { hip, knee, foot, turn: twist }: ReturnType<typeof leg>): void => {
    const goes = radians(twist) * facing;
    const out = facing * mix(0.45, 1, clamp(much));
    const sole = (along: number, high: number): Point => ({
      x: foot.x + (Math.cos(goes) * along * out - Math.sin(goes) * high * 1) * size,
      y: foot.y + (Math.sin(goes) * along * out + Math.cos(goes) * high) * size
    });
    pen.ribbon(`${id}.${name}`, [hip, knee, foot], (along) => size * mix(17, 10.5, along), look.legs, state, { joint: 0.42, pieces: 12 });
    pen.ribbon(`${id}.${name}-foot`, [sole(-4, 2), sole(9, 2.4), sole(24, 3.4)], (along) => size * mix(9.5, 7, along), look.shoes, state, { pieces: 5 });
  };
  const waist = (along: number): number => (along < 0.35 ? mix(23, 22, along / 0.35) : along < 0.8 ? mix(22, 27.5, (along - 0.35) / 0.45) : mix(27.5, 20, (along - 0.8) / 0.2));

  const parts = {
    farArm: () => drawArm('arm-far', far),
    nearArm: () => drawArm('arm-near', near),
    farLeg: () => drawLeg('leg-far', farLeg),
    nearLeg: () => drawLeg('leg-near', nearLeg),
    legs: () => {
      parts.farLeg();
      parts.nearLeg();
    },
    torso: () => {
      if (look.skirt !== undefined) {
        const hem = { x: mix(nearLeg.knee.x, farLeg.knee.x, 0.5), y: mix(nearLeg.knee.y, farLeg.knee.y, 0.5) };
        const end = { x: mix(at.x, hem.x, look.skirt * 1.5), y: mix(at.y, hem.y, look.skirt * 1.5) };
        pen.ribbon(`${id}.skirt`, [from(0, 20), from(0, 4), end], (along) => size * mix(19, 34, along), look.shirt, state, { cut: true, pieces: 8, close: true });
      }
      pen.ribbon(`${id}.torso`, [from(0, 4), middle, neck], (along) => size * thin * waist(along), look.shirt, state, { pieces: 12 });
      pen.ribbon(`${id}.neck`, [{ x: mix(neck.x, chest.x, 0.1), y: mix(neck.y, chest.y, 0.1) }, { x: mix(neck.x, headAt.x, 0.45), y: mix(neck.y, headAt.y, 0.45) }], size * 10, flesh, state, { pieces: 3 });
    },
    head: () => head(pen, id, { ...own, at: headAt, r: headR, turn: own.turn ?? turn, tilt: headTilt }, look, face, state),
    all: () => {
      parts.farArm();
      parts.legs();
      parts.torso();
      parts.head();
      parts.nearArm();
    }
  };
  return { size, neck, chest, headAt, headR, near, far, ...parts };
}

// ---------- Life ----------

/** The eyes shut for a moment every now and then, never at the same pace. */
export function blink(seconds: number, seed: number): number {
  const every = 2.6 + (seed % 7) * 0.31;
  const round = Math.floor(seconds / every);
  const at = every * (0.35 + 0.5 * Math.abs(Math.sin(round * 12.9 + seed)));
  const since = seconds - round * every - at;
  if (since < 0 || since > 0.17) return 1;
  return since < 0.06 ? 1 - since / 0.06 : since < 0.09 ? 0 : (since - 0.09) / 0.08;
}

/** Chest and shoulders going up and down, as a share of what they go. */
export const breath = (seconds: number, rate = 0.26): number => Math.sin(seconds * rate * Math.PI * 2);
