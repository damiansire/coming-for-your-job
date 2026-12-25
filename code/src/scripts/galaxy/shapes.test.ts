import { describe, expect, it } from 'vitest';
import { arrowDots, CLEARING_REACH, clearedDistance, courageOf, easeInOut, orbitOf, pitchFor, seen, TALK_VIEW, type Orbit, type View } from './shapes';

describe('the disc', () => {
  it('keeps every star inside the radius, whatever the spin', () => {
    for (let key = 0; key < 2000; key += 1) {
      const place = seen(orbitOf(key), key * 0.37);
      expect(Math.hypot(place.x, place.y)).toBeLessThan(1.1);
    }
  });

  it('prints the same galaxy every time', () => {
    expect(orbitOf(42)).toEqual(orbitOf(42));
  });

  it('turns, tilts and leans every star as if it went alone', () => {
    const alone = ({ radius, angle, lift }: Orbit, spin: number, { tilt, lean }: View): readonly [x: number, y: number] => {
      const [x, y] = [radius * Math.cos(angle + spin), radius * Math.sin(angle + spin) * tilt + lift];
      return [x * Math.cos(lean) - y * Math.sin(lean), x * Math.sin(lean) + y * Math.cos(lean)];
    };
    for (const view of [TALK_VIEW, { tilt: 0.9, lean: 0.2 }]) {
      for (let key = 0; key < 200; key += 1) {
        const [x, y] = alone(orbitOf(key), key * 0.61, view);
        const place = seen(orbitOf(key), key * 0.61, view);
        expect(place.x).toBeCloseTo(x, 10);
        expect(place.y).toBeCloseTo(y, 10);
      }
    }
  });
});

describe('the clearing the words open', () => {
  it('leaves everything alone while shut', () => {
    for (const d of [0, 0.4, 1, 1.4, 3]) expect(clearedDistance(d, 0)).toBeCloseTo(d);
  });

  it('empties the middle when open', () => {
    expect(clearedDistance(0, 1)).toBeGreaterThanOrEqual(1);
  });

  it('never jumps at its edge and never swaps two stars', () => {
    expect(clearedDistance(CLEARING_REACH - 1e-6, 1)).toBeCloseTo(CLEARING_REACH, 4);
    let last = -1;
    for (let d = 0; d < 2; d += 0.05) {
      const next = clearedDistance(d, 1);
      expect(next).toBeGreaterThan(last);
      last = next;
    }
  });
});

describe('fear', () => {
  const reached = (fear: number): readonly number[] => Array.from({ length: 1000 }, (_, key) => key).filter((key) => courageOf(orbitOf(key), key) <= fear);

  it('reaches nobody at 0 and everybody at 1', () => {
    expect(reached(0)).toHaveLength(0);
    expect(reached(1)).toHaveLength(1000);
  });

  it('only ever adds stars as it grows', () => {
    const some = reached(0.4);
    const more = new Set(reached(0.7));
    expect(some.length).toBeGreaterThan(0);
    expect(more.size).toBeGreaterThan(some.length);
    expect(some.every((key) => more.has(key))).toBe(true);
  });
});

describe('small helpers', () => {
  it('spreads an area over the dots it was given', () => {
    expect(pitchFor(40_000, 400)).toBe(10);
  });

  it('eases from rest to rest', () => {
    expect(easeInOut(0)).toBe(0);
    expect(easeInOut(0.5)).toBeCloseTo(0.5);
    expect(easeInOut(1)).toBe(1);
  });
});

describe('the arrow', () => {
  const right = { tip: { x: 300, y: 100 }, towards: { x: 1, y: 0 }, length: 200 };

  it('ends at its tip, goes no further back than its length and is the same on both sides', () => {
    const dots = arrowDots(right, 8);
    expect(Math.max(...dots.map(({ x }) => x))).toBe(300);
    expect(Math.min(...dots.map(({ x }) => x))).toBeGreaterThanOrEqual(100);
    expect(dots.reduce((sum, { y }) => sum + (y - 100), 0)).toBeCloseTo(0);
  });

  it('is wider at the back of its head than along its shaft', () => {
    const dots = arrowDots(right, 4);
    const widthAt = (x: number): number => dots.filter((dot) => Math.abs(dot.x - x) < 2.1).length;
    expect(widthAt(220)).toBeGreaterThan(widthAt(140) * 2);
  });

  it('turns with the way it points', () => {
    const down = arrowDots({ ...right, towards: { x: 0, y: 1 } }, 8);
    expect(Math.max(...down.map(({ y }) => y))).toBe(100);
    expect(down).toHaveLength(arrowDots(right, 8).length);
  });
});
