// What the stars draw has to leave his balloon alone. Plain math on boxes, in whatever units it is handed.

import type { Point } from './shapes';
import type { Box } from './sky';

/** A drawing: where its middle goes and how tall it is. */
export interface Frame {
  readonly at: Point;
  readonly height: number;
}

/** Where a drawing has ink on screen. Its extent is measured from its middle, in heights of the drawing. */
export const boxOf = ({ at, height }: Frame, extent: Box): Box => ({
  left: at.x + extent.left * height,
  top: at.y + extent.top * height,
  width: extent.width * height,
  height: extent.height * height
});

/** Whether the straight way from one point to the other goes through the box. */
export function crosses(from: Point, to: Point, box: Box): boolean {
  let enters = 0;
  let leaves = 1;
  const sides = [
    { start: from.x, step: to.x - from.x, low: box.left, high: box.left + box.width },
    { start: from.y, step: to.y - from.y, low: box.top, high: box.top + box.height }
  ];
  for (const { start, step, low, high } of sides) {
    if (step === 0) {
      if (start < low || start > high) return false;
      continue;
    }
    const atLow = (low - start) / step;
    const atHigh = (high - start) / step;
    enters = Math.max(enters, Math.min(atLow, atHigh));
    leaves = Math.min(leaves, Math.max(atLow, atHigh));
  }
  return enters <= leaves;
}

/** The extent of dots printed around a middle, in the same units as the dots. */
export function extentOf(dots: readonly Point[]): Box {
  const xs = dots.map(({ x }) => x);
  const ys = dots.map(({ y }) => y);
  const left = Math.min(...xs);
  const top = Math.min(...ys);
  return { left, top, width: Math.max(...xs) - left, height: Math.max(...ys) - top };
}

const overlaps = (a: Box, b: Box): boolean => a.left < b.left + b.width && b.left < a.left + a.width && a.top < b.top + b.height && b.top < a.top + a.height;

/** How far down some words have to go to be read right under what covers any of them. 0 if nothing does. */
export function dipUnder(words: readonly Box[], inTheWay: Box, gap: number): number {
  const keepOff: Box = { left: inTheWay.left - gap, top: inTheWay.top - gap, width: inTheWay.width + gap * 2, height: inTheWay.height + gap * 2 };
  if (!words.some((word) => overlaps(word, keepOff))) return 0;
  const under = words.filter(({ left, width }) => left < keepOff.left + keepOff.width && keepOff.left < left + width);
  return Math.max(...under.map(({ top }) => keepOff.top + keepOff.height - top));
}

/** Where the ink of a drawing may go sideways: its left edge no further left than this, its right edge no further right. */
export interface Lane {
  readonly left: number;
  readonly right: number;
}

/**
 * The same drawing, moved sideways away from what is in the way until its ink keeps this far from it, but never out of
 * its lane. What the lane does not let it clear is left for fitBeside.
 */
export function slideAside(frame: Frame, extent: Box, inTheWay: Box, gap: number, lane: Lane): Frame {
  const drawn = boxOf(frame, extent);
  const keepOff: Box = { left: inTheWay.left - gap, top: inTheWay.top - gap, width: inTheWay.width + gap * 2, height: inTheWay.height + gap * 2 };
  if (!overlaps(drawn, keepOff)) return frame;
  const isOnTheRight = inTheWay.left + inTheWay.width / 2 > drawn.left + drawn.width / 2;
  const wanted = isOnTheRight ? keepOff.left - (drawn.left + drawn.width) : keepOff.left + keepOff.width - drawn.left;
  const allowed = isOnTheRight ? Math.min(0, lane.left - drawn.left) : Math.max(0, lane.right - (drawn.left + drawn.width));
  const by = isOnTheRight ? Math.max(wanted, allowed) : Math.min(wanted, allowed);
  return { at: { x: frame.at.x + by, y: frame.at.y }, height: frame.height };
}

/**
 * The same drawing, made smaller until its ink keeps this far from what is in the way. It shrinks towards its side away
 * from it, so the ink on that side stays where it was, and it takes whichever way leaves it biggest.
 */
export function fitBeside(frame: Frame, extent: Box, inTheWay: Box, gap: number): Frame {
  const drawn = boxOf(frame, extent);
  const keepOff: Box = { left: inTheWay.left - gap, top: inTheWay.top - gap, width: inTheWay.width + gap * 2, height: inTheWay.height + gap * 2 };
  if (!overlaps(drawn, keepOff)) return frame;
  const right = drawn.left + drawn.width;
  const bottom = drawn.top + drawn.height;
  const middle = { x: drawn.left + drawn.width / 2, y: drawn.top + drawn.height / 2 };
  const ways: readonly { readonly share: number; readonly toward: Point }[] = [
    { share: (keepOff.left - drawn.left) / drawn.width, toward: { x: drawn.left, y: middle.y } },
    { share: (right - (keepOff.left + keepOff.width)) / drawn.width, toward: { x: right, y: middle.y } },
    { share: (keepOff.top - drawn.top) / drawn.height, toward: { x: middle.x, y: drawn.top } },
    { share: (bottom - (keepOff.top + keepOff.height)) / drawn.height, toward: { x: middle.x, y: bottom } }
  ];
  const best = ways.reduce((most, way) => (way.share > most.share ? way : most));
  const share = Math.max(0, Math.min(1, best.share));
  return {
    at: { x: best.toward.x + (frame.at.x - best.toward.x) * share, y: best.toward.y + (frame.at.y - best.toward.y) * share },
    height: frame.height * share
  };
}
