// Where each star belongs, as plain math. Units are fractions of the galaxy's radius with the origin at its heart, so
// nothing here knows about pixels, canvases or time beyond the angle it is handed.

import { hash, hashBetween } from '../core/seed';

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** A star's fixed place in the disc, before the disc turns. */
export interface Orbit {
  readonly radius: number;
  readonly angle: number;
  /** Off the plane of the disc, so the core reads as a bulge and not as a coin. */
  readonly lift: number;
}

const ARMS = 2;
const ARM_WIND = 4.4;
const CORE_SHARE = 0.2;
const CORE_RADIUS = 0.24;
/** Stars that follow no arm. They fill the dark between the arms, so there is something to read wherever one looks. */
const DRIFTER_SHARE = 0.2;

/** From where the disc is looked at: how open it seems and how much it leans. */
export interface View {
  readonly tilt: number;
  readonly lean: number;
}
/** How it is seen while they talk. */
export const TALK_VIEW: View = { tilt: 0.5, lean: -0.34 };

export function orbitOf(key: number): Orbit {
  const inCore = hash(key + 0.11) < CORE_SHARE;
  if (inCore) {
    const radius = CORE_RADIUS * Math.sqrt(hash(key + 0.23));
    const bulge = Math.sqrt(1 - (radius / CORE_RADIUS) ** 2);
    return { radius, angle: hash(key + 0.37) * Math.PI * 2, lift: hashBetween(key + 0.41, -0.1, 0.1) * bulge };
  }
  const along = Math.pow(hash(key + 0.53), 0.72);
  const radius = CORE_RADIUS * 0.6 + along * (1 - CORE_RADIUS * 0.6);
  if (hash(key + 0.47) < DRIFTER_SHARE) return { radius, angle: hash(key + 0.59) * Math.PI * 2, lift: 0 };
  const arm = Math.floor(hash(key + 0.61) * ARMS) * ((Math.PI * 2) / ARMS);
  // Two rolls averaged: most stars hug the arm and a few wander between arms.
  const stray = (hash(key + 0.71) + hash(key + 0.83) - 1) * (0.95 - along * 0.35);
  return { radius, angle: arm + along * ARM_WIND + stray, lift: 0 };
}

/** Where it is in the disc as the disc lies there, before it turns. */
export const flatOf = ({ radius, angle }: Orbit): Point => ({ x: radius * Math.cos(angle), y: radius * Math.sin(angle) });

/**
 * The disc turned by spin and seen from where we stand, for all of its stars at once: how far across (x) and down (y) the screen
 * a step along each axis of the disc goes, and one off its plane.
 */
export interface Projection {
  readonly xx: number;
  readonly xy: number;
  readonly xLift: number;
  readonly yx: number;
  readonly yy: number;
  readonly yLift: number;
}

export function projectionOf(spin: number, { tilt, lean }: View = TALK_VIEW): Projection {
  const [turnedX, turnedY] = [Math.cos(spin), Math.sin(spin)];
  const [leanX, leanY] = [Math.cos(lean), Math.sin(lean)];
  return {
    xx: turnedX * leanX - turnedY * tilt * leanY,
    xy: -turnedY * leanX - turnedX * tilt * leanY,
    xLift: -leanY,
    yx: turnedX * leanY + turnedY * tilt * leanX,
    yy: turnedX * tilt * leanX - turnedY * leanY,
    yLift: leanX
  };
}

/** A place of the disc as it lies there, on the screen. */
export const projected = ({ xx, xy, xLift, yx, yy, yLift }: Projection, x: number, y: number, lift: number): Point => ({
  x: x * xx + y * xy + lift * xLift,
  y: x * yx + y * yy + lift * yLift
});

/** The orbit seen from where we stand, with the whole disc turned by spin. */
export function seen(orbit: Orbit, spin: number, view: View = TALK_VIEW): Point {
  const { x, y } = flatOf(orbit);
  return projected(projectionOf(spin, view), x, y, orbit.lift);
}

/** How far past its edge the clearing still moves stars, in clearing radii. */
export const CLEARING_REACH = 1.5;

/**
 * How much further out a star goes to leave room for words. Takes and returns a distance measured in clearing radii:
 * the middle goes to the edge, the edge of reach stays where it was, and no two stars swap order.
 */
export function clearedDistance(distance: number, open: number): number {
  if (distance >= CLEARING_REACH) return distance;
  const pushed = 1 + (distance / CLEARING_REACH) * (CLEARING_REACH - 1);
  return distance + (pushed - distance) * open;
}

export interface Arrow {
  readonly tip: Point;
  /** Which way it points, as a vector one unit long. */
  readonly towards: Point;
  readonly length: number;
}

/** The arrow's parts, as shares of its length. */
const ARROW = { head: 0.42, headHalf: 0.25, shaftHalf: 0.075 } as const;

/** Places in rows, pitch apart, that fill an arrow. The same on both sides of its axis. */
export function arrowDots({ tip, towards, length }: Arrow, pitch: number): readonly Point[] {
  const dots: Point[] = [];
  for (let back = 0; back <= length; back += pitch) {
    const share = back / length;
    const half = (share <= ARROW.head ? (share / ARROW.head) * ARROW.headHalf : ARROW.shaftHalf) * length;
    const aside = Math.floor(half / pitch);
    for (let row = -aside; row <= aside; row += 1) {
      const across = row * pitch;
      dots.push({ x: tip.x - towards.x * back - towards.y * across, y: tip.y - towards.y * back + towards.x * across });
    }
  }
  return dots;
}

/** How much of a star's turn to go red is chance. The rest is its distance, so fear spreads out from the heart. */
const FEAR_CHANCE = 0.35;

/** How much fear it takes to reach this star, 0 to 1. The ones it has reached stay with it, however much more there is. */
export const courageOf = (orbit: Orbit, key: number): number => Math.min(1, orbit.radius) * (1 - FEAR_CHANCE) + hash(key + 0.77) * FEAR_CHANCE;

/** The grid step that spreads a printed area over this many dots. */
export const pitchFor = (area: number, dots: number): number => Math.sqrt(area / Math.max(1, dots));

export const easeInOut = (t: number): number => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
