// The way to the last screen, as plain math. An arm of the galaxy reaches his planet, picks him up, takes him once around its
// heart and leaves him where he was, under another sky.
//
// Everything comes out of how many seconds have gone by, so the ride can be hurried, run backwards or laid out again on a
// screen of another size in the middle of it.

import type { Point, View } from './shapes';

/** Where the ride goes on this screen. */
export interface Way {
  readonly width: number;
  readonly height: number;
  /** The heart of the galaxy, which it goes around. */
  readonly heart: Point;
  /** His feet on his planet, where it starts and where it ends. */
  readonly home: Point;
  /** How tall he is there, in pixels. */
  readonly him: number;
  /** From where the disc that carries him is looked at. */
  readonly view: View;
  /** How close to the heart it takes him, as a share of how far from it his planet is. */
  readonly dip: number;
}

/** The disc that turns with him on it. Its edge, at 1, goes through his planet. */
export interface Disc {
  readonly way: Way;
  /** In pixels, at the depth of the heart. */
  readonly radius: number;
  /** Where on it his planet is, and how much bigger things look there than at the heart. */
  readonly angle: number;
  readonly near: number;
}

/** A place of the disc on screen. */
export interface Spot extends Point {
  /** How much bigger things look there than at the heart. */
  readonly near: number;
}

/** What is around him: his planet, the blue of the whole talk, the heart of the galaxy or the night of the last screen. */
export type Around = 'planet' | 'day' | 'heart' | 'night';

export interface Moment {
  readonly feet: Point;
  /** How tall he looks, as a share of how tall he is on his planet. */
  readonly size: number;
  /** In degrees. */
  readonly lean: number;
  /** Where the arm holds him on the disc, and how fast the whole of it turns, in radians per second. */
  readonly reach: number;
  readonly angle: number;
  readonly pace: number;
  /** How much of the arm has come out, 0 to 1. At 1 it is under his feet. */
  readonly unrolled: number;
  /** How far under the screen his planet is, 0 to 1. */
  readonly sunk: number;
  /** How far each colour has spread from the heart, 0 to 1. */
  readonly warm: number;
  readonly dark: number;
  readonly around: Around;
}

const TURN = Math.PI * 2;
/** How strong the perspective is. At 1, what goes under the heart by a whole radius would touch the glass. */
const DEPTH = 0.5;

/** In seconds from the start. The colours change while he is on the far side, where he is small and there is only sky. */
export const TIMES = {
  unrolls: [0.1, 1.05],
  picks: 1,
  sinks: [1.05, 2.3],
  warms: [1.75, 3.15],
  darkens: [3.75, 5.05],
  rises: [4.75, 5.8],
  /** The arm lets go of him a little before his planet, and he lands on it. */
  lets: 5.25,
  lands: 6
} as const;
/** The landing has to be seen before he says anything. */
export const RIDE_SECONDS = 6.4;

/** How high he goes when the arm lets go of him, in his heights. */
const TOSS = 0.34;
/** What carries him has him by the feet, so the rest of him comes a little later: degrees for each of his heights per second. */
const LAG = { per: 5.6, most: 25 } as const;
/** With nothing under him he also rocks a little. */
const ROCKING = { degrees: 8, rate: 2.1 } as const;
/** The step to measure his speed with, in seconds. */
const STEP = 0.02;

const within = (value: number): number => Math.min(1, Math.max(0, value));
const smooth = (t: number): number => {
  const share = within(t);
  return share * share * (3 - 2 * share);
};
const between = ([from, to]: readonly [number, number], seconds: number): number => within((seconds - from) / (to - from));

const nearnessAt = (reach: number, angle: number): number => 1 / (1 - DEPTH * reach * Math.sin(angle));

/** Lays the disc so that turning it takes him from his planet and brings him back to it. */
export function discThrough(way: Way): Disc {
  const { heart, home, view } = way;
  const dx = home.x - heart.x;
  const dy = home.y - heart.y;
  const across = dx * Math.cos(view.lean) + dy * Math.sin(view.lean);
  const down = (dy * Math.cos(view.lean) - dx * Math.sin(view.lean)) / view.tilt;
  const angle = Math.atan2(down, across);
  const near = nearnessAt(1, angle);
  return { way, angle, near, radius: Math.hypot(across, down) / near };
}

/** Where a place of the disc is on screen. What is on this side of the heart is nearer: lower and bigger. */
export function spotOn({ way: { heart, view }, radius }: Disc, reach: number, angle: number, lift = 0): Spot {
  const near = nearnessAt(reach, angle);
  const x = reach * Math.cos(angle) * near * radius;
  const y = (reach * Math.sin(angle) * view.tilt - lift) * near * radius;
  const cos = Math.cos(view.lean);
  const sin = Math.sin(view.lean);
  return { x: heart.x + x * cos - y * sin, y: heart.y + x * sin + y * cos, near };
}

interface Hold {
  readonly reach: number;
  readonly angle: number;
  readonly gone: number;
}

/** Where on the disc the arm has him. It starts and ends slowly, and goes closer to the heart on the way. */
function holdAt({ way, angle }: Disc, seconds: number): Hold {
  const gone = between([TIMES.picks, TIMES.lands], seconds);
  const round = (1 - Math.cos(Math.PI * gone)) / 2;
  return { gone, angle: angle - TURN * round, reach: 1 - (1 - way.dip) * Math.max(0, Math.sin(Math.PI * round)) ** 0.7 };
}

function feetAt(disc: Disc, seconds: number): Spot {
  const { reach, angle } = holdAt(disc, seconds);
  const spot = spotOn(disc, reach, angle);
  const tossed = between([TIMES.lets, TIMES.lands], seconds);
  return { ...spot, y: spot.y - Math.sin(Math.PI * tossed) * TOSS * disc.way.him * (spot.near / disc.near) };
}

/** From the heart to the corner of the screen that is farthest from it. */
export const farthest = ({ width, height, heart }: Pick<Way, 'width' | 'height' | 'heart'>): number => Math.hypot(Math.max(heart.x, width - heart.x), Math.max(heart.y, height - heart.y));

/** How wide the edge of a colour is while its dots are still growing, and how much it bends with the turn of the galaxy. */
const EDGE = { width: 0.34, bend: 0.3, arms: 2, twist: 5 } as const;

/**
 * How much of its cell a dot of the spreading colour fills, from nothing to all of it. Away goes from 0 in the heart to 1
 * in the farthest corner, and bearing is the angle there from the heart.
 */
export function spreadAt(away: number, bearing: number, spread: number): number {
  if (spread <= 0) return 0;
  const bent = away * (1 + EDGE.bend * Math.sin(bearing * EDGE.arms + away * EDGE.twist));
  return within((spread * (1 + EDGE.width + EDGE.bend) - bent) / EDGE.width);
}

export function momentAt(disc: Disc, seconds: number): Moment {
  const { way } = disc;
  const { reach, angle, gone } = holdAt(disc, seconds);
  const feet = feetAt(disc, seconds);
  const before = feetAt(disc, seconds - STEP);
  const after = feetAt(disc, seconds + STEP);
  const speed = (after.x - before.x) / (STEP * 2) / way.him;
  const adrift = Math.sin(Math.PI * gone);
  // Colours spread like something that comes closer: slowly at first, and then all at once.
  const warm = between(TIMES.warms, seconds) ** 1.5;
  const dark = between(TIMES.darkens, seconds) ** 1.5;
  const isIn = (spread: number): boolean =>
    spreadAt(Math.hypot(feet.x - way.heart.x, feet.y - way.heart.y) / farthest(way), Math.atan2(feet.y - way.heart.y, feet.x - way.heart.x), spread) > 0.5;
  return {
    feet: { x: feet.x, y: feet.y },
    size: feet.near / disc.near,
    lean: Math.min(LAG.most, Math.max(-LAG.most, -speed * LAG.per)) + Math.sin(seconds * ROCKING.rate) * ROCKING.degrees * adrift,
    reach,
    angle,
    pace: (Math.PI * TURN * adrift) / 2 / (TIMES.lands - TIMES.picks),
    unrolled: smooth(between(TIMES.unrolls, seconds)),
    sunk: smooth(between(TIMES.sinks, seconds)) * (1 - smooth(between(TIMES.rises, seconds))),
    warm,
    dark,
    around: isIn(dark) ? 'night' : isIn(warm) ? 'heart' : seconds < TIMES.picks ? 'planet' : 'day'
  };
}
