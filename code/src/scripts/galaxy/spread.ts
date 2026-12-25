// How a colour comes over the sky: as print does, in dots that grow until there is nothing between them, and bent by the turn
// of the galaxy.

import type { Point } from './shapes';

/** From a point to the corner of the screen that is farthest from it. */
export const farthest = (width: number, height: number, from: Point): number => Math.hypot(Math.max(from.x, width - from.x), Math.max(from.y, height - from.y));

/** How wide the edge of a colour is while its dots are still growing, and how much it bends. */
const EDGE = { width: 0.34, bend: 0.3, arms: 2, twist: 5 } as const;

/**
 * How much of its cell a dot of the spreading colour fills, from nothing to all of it. Away goes from 0 where it comes from to
 * 1 in the farthest corner, and bearing is the angle there from where it comes.
 */
export function spreadAt(away: number, bearing: number, spread: number): number {
  if (spread <= 0) return 0;
  const bent = away * (1 + EDGE.bend * Math.sin(bearing * EDGE.arms + away * EDGE.twist));
  return Math.min(1, Math.max(0, (spread * (1 + EDGE.width + EDGE.bend) - bent) / EDGE.width));
}
