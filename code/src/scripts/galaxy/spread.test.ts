import { describe, expect, it } from 'vitest';
import { farthest, spreadAt } from './spread';

describe('a colour that spreads over the sky', () => {
  const places = Array.from({ length: 21 }, (_, away) => Array.from({ length: 24 }, (_unused, turn) => ({ away: away / 20, bearing: (turn / 24) * Math.PI * 2 }))).flat();

  it('is nowhere before it starts, and everywhere when it is done', () => {
    for (const { away, bearing } of places) {
      expect(spreadAt(away, bearing, 0)).toBe(0);
      expect(spreadAt(away, bearing, 1)).toBe(1);
    }
  });

  it('only grows', () => {
    for (const { away, bearing } of places) {
      const grown = Array.from({ length: 51 }, (_, step) => spreadAt(away, bearing, step / 50));
      for (const [step, share] of grown.entries()) expect(share).toBeGreaterThanOrEqual(grown[step - 1] ?? 0);
    }
  });

  it('starts where it comes from', () => {
    expect(spreadAt(0, 0, 0.3)).toBe(1);
    expect(spreadAt(1, 0, 0.3)).toBe(0);
  });

  it('is measured up to the corner that is farthest from there', () => {
    expect(farthest(100, 100, { x: 70, y: 60 })).toBeCloseTo(Math.hypot(70, 60));
  });
});
