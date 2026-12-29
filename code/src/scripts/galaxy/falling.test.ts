import { describe, expect, it } from 'vitest';
import { FALL_LASTS, fallingAt } from './falling';

const SCREEN = { width: 1600, height: 900 } as const;
const at = (which: number, seconds: number): ReturnType<typeof fallingAt> => fallingAt(which, seconds, SCREEN.width, SCREEN.height);

describe('a star that falls', () => {
  it('is only there while it falls', () => {
    expect(at(0, 0)).toEqual([]);
    expect(at(0, FALL_LASTS / 2).length).toBeGreaterThan(0);
    expect(at(0, FALL_LASTS)).toEqual([]);
  });

  it('comes out of nothing and goes back to it, its head first and its trail thinner', () => {
    for (let which = 0; which < 8; which += 1) {
      const [begins, middle, ends] = [0.02, 0.5, 0.98].map((share) => at(which, share * FALL_LASTS).map(({ size }) => size));
      expect(Math.max(...(begins ?? []))).toBeLessThan(0.6);
      expect(Math.max(...(ends ?? []))).toBeLessThan(0.6);
      expect([...(middle ?? [])].sort((one, other) => other - one)).toEqual(middle);
    }
  });

  it('always goes down, across the screen, and never twice in a row by the same place', () => {
    const paths = Array.from({ length: 8 }, (_, which) => [at(which, 0.3)[0], at(which, 1.2)[0]] as const);
    for (const [from, to] of paths) {
      expect(to?.y ?? 0).toBeGreaterThan(from?.y ?? Infinity);
      expect(to?.x).toBeGreaterThan(0);
      expect(to?.x).toBeLessThan(SCREEN.width);
    }
    paths.slice(1).forEach(([from], index) => expect(Math.abs((from?.x ?? 0) - (paths[index]?.[0]?.x ?? 0))).toBeGreaterThan(100));
  });
});
