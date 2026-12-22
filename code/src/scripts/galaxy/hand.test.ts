import { describe, expect, it } from 'vitest';
import { fingerOf, handAt, type Grip, type Held } from './hand';

const FINGERS = Array.from({ length: 900 }, (_, key) => fingerOf(key));
const HELD: Grip = { feet: { x: 1000, y: 700 }, tall: 300, hand: 1, held: 1, flowed: 0, lap: 0 };
const starsOf = (grip: Partial<Grip>): readonly Held[] => FINGERS.map((finger) => handAt(finger, { ...HELD, ...grip }));
/** How far a star is from his soles, in his heights. */
const fromHisSoles = ({ x, y }: Held, { feet, tall }: Grip = HELD): { x: number; y: number } => ({ x: (x - feet.x) / tall, y: (y - feet.y) / tall });
const seen = (stars: readonly Held[]): readonly Held[] => stars.filter(({ size }) => size > 0.05);
/** The farthest any star that can be seen goes from one frame to the next, in his heights. */
function farthestStep(frames: readonly (readonly Held[])[]): number {
  let farthest = 0;
  for (const [frame, stars] of frames.entries()) {
    for (const [key, star] of stars.entries()) {
      const was = frames[frame - 1]?.[key];
      if (was !== undefined && Math.min(star.size, was.size) >= 0.12) farthest = Math.max(farthest, Math.hypot(star.x - was.x, star.y - was.y) / HELD.tall);
    }
  }
  return farthest;
}

describe('her hand', () => {
  it('is not there until it has some of him, and then star by star', () => {
    expect(seen(starsOf({ held: 0 }))).toHaveLength(0);
    const half = seen(starsOf({ held: 0.5 })).length / seen(starsOf({})).length;
    expect(half).toBeGreaterThan(0.35);
    expect(half).toBeLessThan(0.8);
  });

  it('is thickest right under his soles', () => {
    const under = seen(starsOf({})).map((star) => fromHisSoles(star)).filter(({ x, y }) => Math.abs(x) < 0.45 && y > -0.12 && y < 0.35);
    expect(under.length / FINGERS.length).toBeGreaterThan(0.4);
  });

  it('only goes over his shoes, never over the rest of him', () => {
    for (const hand of [1, 1.9]) {
      for (const star of starsOf({ hand })) {
        if (!star.isInFront) continue;
        const { x, y } = fromHisSoles(star);
        expect(Math.abs(x)).toBeLessThan(0.75);
        if (Math.abs(x) < 0.2) expect(y).toBeGreaterThan(-0.32);
      }
    }
  });

  it('never stops, and no star is seen going back to the start of it', () => {
    const step = farthestStep(Array.from({ length: 181 }, (_, frame) => starsOf({ flowed: frame / 180 })));
    expect(step).toBeGreaterThan(0);
    expect(step).toBeLessThan(0.08);
  });

  it('looks the same however big he looks', () => {
    const [big, small] = [starsOf({}), starsOf({ tall: 30 })];
    for (const [key, star] of small.entries()) {
      const same = big[key];
      if (same === undefined) continue;
      expect(fromHisSoles(star, { ...HELD, tall: 30 }).x).toBeCloseTo(fromHisSoles(same).x, 6);
      expect(fromHisSoles(star, { ...HELD, tall: 30 }).y).toBeCloseTo(fromHisSoles(same).y, 6);
    }
  });

  it('sends some of them round him, over his head and on both sides, and gets them back', () => {
    const [before, half, after] = [starsOf({ lap: 0 }), starsOf({ lap: 0.5 }), starsOf({ lap: 1 })];
    expect(after).toEqual(before);
    const away = half.filter((star, key) => star.x !== before[key]?.x);
    expect(away.length / FINGERS.length).toBeGreaterThan(0.2);
    expect(away.length / FINGERS.length).toBeLessThan(0.4);
    expect(away.some((star) => fromHisSoles(star).y < -0.8)).toBe(true);
    expect(new Set(starsOf({ lap: 0.3 }).filter((star, key) => star.x !== before[key]?.x).map(({ isInFront }) => isInFront)).size).toBe(2);
  });

  it('takes them there and back without a jump', () => {
    expect(farthestStep(Array.from({ length: 121 }, (_, frame) => starsOf({ lap: frame / 120 })))).toBeLessThan(0.22);
  });
});
