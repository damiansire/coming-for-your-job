import { describe, expect, it } from 'vitest';
import { boxOf, extentOf, fitBeside } from './room';

const face = { at: { x: 744, y: 440 }, height: 720 };
const INK = { left: -0.4, top: -0.45, width: 0.8, height: 0.92 };
const GAP = 20;

describe('extentOf', () => {
  it('spans the dots it is given', () => {
    expect(extentOf([{ x: -0.3, y: 0.2 }, { x: 0.4, y: -0.5 }, { x: 0, y: 0.45 }])).toEqual({ left: -0.3, top: -0.5, width: 0.7, height: 0.95 });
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
