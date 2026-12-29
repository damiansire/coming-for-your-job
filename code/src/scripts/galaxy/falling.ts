// A star that falls across the sky now and then, while there is nothing new to look at. Plain math, in shares of the screen's
// height, so it is as long and as fast on every screen.

import { hashBetween } from '../core/seed';
import type { Point } from './shapes';

/** How long it takes. Slow for one of these: nobody has to hurry to see it. */
export const FALL_LASTS = 1.5;
/** How far it goes, how much of that is its trail, and the dots it is printed with: how many, and how big the first one. */
const FALL = { far: 0.46, trail: 0.24, dots: 22, size: 3.4 } as const;
/** From where in the screen, and which way in degrees: 0 is to the right, 90 is down. By the edges, where the drawings are not. */
const WAYS = [
  { x: 0.99, y: 0.05, turn: 152 },
  { x: 0.02, y: 0.07, turn: 34 },
  { x: 0.6, y: 0.02, turn: 24 },
  { x: 0.3, y: 0.02, turn: 158 }
] as const;

export interface FallingDot extends Point {
  readonly size: number;
}

/** The dots of the one with this number, some seconds after it began, from its head back. None once it is over. */
export function fallingAt(which: number, seconds: number, width: number, height: number): readonly FallingDot[] {
  if (seconds <= 0 || seconds >= FALL_LASTS) return [];
  const way = WAYS[which % WAYS.length] ?? WAYS[0];
  const angle = ((way.turn + hashBetween(which, -6, 6)) * Math.PI) / 180;
  const share = seconds / FALL_LASTS;
  // It comes out of nothing and goes back to it.
  const light = Math.sin(share * Math.PI) ** 0.7;
  const head = share * FALL.far;
  return Array.from({ length: FALL.dots }, (_, dot) => {
    const back = dot / (FALL.dots - 1);
    const gone = Math.max(0, head - back ** 1.2 * FALL.trail * light) * height;
    return { x: way.x * width + Math.cos(angle) * gone, y: way.y * height + Math.sin(angle) * gone, size: FALL.size * light * (1 - back) ** 1.5 };
  });
}
