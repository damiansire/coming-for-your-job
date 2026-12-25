import { describe, expect, it } from 'vitest';
import { boxOf, crosses, dipUnder, extentOf, fitBeside, slideAside } from './room';

const face = { at: { x: 744, y: 440 }, height: 720 };
const INK = { left: -0.4, top: -0.45, width: 0.8, height: 0.92 };
const GAP = 20;

describe('extentOf', () => {
  it('spans the dots it is given', () => {
    expect(extentOf([{ x: -0.3, y: 0.2 }, { x: 0.4, y: -0.5 }, { x: 0, y: 0.45 }])).toEqual({ left: -0.3, top: -0.5, width: 0.7, height: 0.95 });
  });
});

describe('crosses', () => {
  const box = { left: 100, top: 100, width: 200, height: 50 };

  it('sees a way that goes through, whatever its direction', () => {
    expect(crosses({ x: 0, y: 0 }, { x: 400, y: 250 }, box)).toBe(true);
    expect(crosses({ x: 200, y: 300 }, { x: 200, y: 0 }, box)).toBe(true);
    expect(crosses({ x: 400, y: 120 }, { x: 0, y: 120 }, box)).toBe(true);
  });

  it('lets by one that stops before it, or goes past a corner', () => {
    expect(crosses({ x: 0, y: 120 }, { x: 90, y: 120 }, box)).toBe(false);
    expect(crosses({ x: 0, y: 90 }, { x: 400, y: 90 }, box)).toBe(false);
    expect(crosses({ x: 40, y: 130 }, { x: 130, y: 60 }, box)).toBe(false);
  });
});

describe('fitBeside', () => {
  it('leaves a drawing that is already clear as it was', () => {
    expect(fitBeside(face, INK, { left: 1200, top: 100, width: 200, height: 100 }, GAP)).toBe(face);
  });

  it('shrinks a face away from a balloon on its right and keeps the ink on its left where it was', () => {
    const balloon = { left: 965, top: 389, width: 353, height: 57 };
    const before = boxOf(face, INK);
    const fitted = boxOf(fitBeside(face, INK, balloon, GAP), INK);
    expect(fitted.left).toBeCloseTo(before.left);
    expect(fitted.left + fitted.width).toBeCloseTo(balloon.left - GAP);
    expect(fitted.top + fitted.height / 2).toBeCloseTo(before.top + before.height / 2);
  });

  it('takes the way that leaves it biggest: a balloon low down sends it up', () => {
    const balloon = { left: 300, top: 760, width: 900, height: 60 };
    const fitted = boxOf(fitBeside(face, INK, balloon, GAP), INK);
    expect(fitted.top).toBeCloseTo(boxOf(face, INK).top);
    expect(fitted.top + fitted.height).toBeCloseTo(balloon.top - GAP);
  });

  it('never grows and never goes below nothing', () => {
    expect(fitBeside(face, INK, { left: 0, top: 0, width: 2000, height: 2000 }, GAP).height).toBe(0);
  });
});

describe('slideAside', () => {
  const balloon = { left: 965, top: 389, width: 353, height: 57 };
  const wide = { left: 0, right: 1600 };

  it('leaves a drawing that is already clear as it was', () => {
    expect(slideAside(face, INK, { left: 1200, top: 100, width: 200, height: 100 }, GAP, wide)).toBe(face);
  });

  it('moves a face left, the same size, until its ink clears a balloon on its right', () => {
    const slid = slideAside(face, INK, balloon, GAP, wide);
    const box = boxOf(slid, INK);
    expect(slid.height).toBe(face.height);
    expect(slid.at.y).toBe(face.at.y);
    expect(box.left + box.width).toBeCloseTo(balloon.left - GAP);
  });

  it('stops at the edge of its lane and leaves the rest of the way to fitBeside', () => {
    const lane = { left: 430, right: 1600 };
    const slid = slideAside(face, INK, balloon, GAP, lane);
    expect(boxOf(slid, INK).left).toBeCloseTo(430);
    const fitted = boxOf(fitBeside(slid, INK, balloon, GAP), INK);
    expect(fitted.left).toBeCloseTo(430);
    expect(fitted.left + fitted.width).toBeCloseTo(balloon.left - GAP);
  });

  it('never moves towards what is in the way', () => {
    expect(slideAside(face, INK, balloon, GAP, { left: 600, right: 1600 }).at.x).toBe(face.at.x);
  });
});

describe('dipUnder', () => {
  const over = { left: 400, top: 300, width: 400, height: 70 };
  const word = (left: number, top: number): { left: number; top: number; width: number; height: number } => ({ left, top, width: 120, height: 40 });

  it('leaves words alone when nothing covers them', () => {
    expect(dipUnder([word(100, 320), word(200, 400)], over, 10)).toBe(0);
  });

  it('takes every word that would be covered right under it, and no further', () => {
    const words = [word(100, 330), word(330, 330), word(350, 370)];
    const dip = dipUnder(words, over, 10);
    expect(Math.min(...words.slice(1).map(({ top }) => top + dip))).toBe(over.top + over.height + 10);
  });
});
