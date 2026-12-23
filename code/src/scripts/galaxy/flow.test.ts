import { describe, expect, it } from 'vitest';
import { hash } from '../core/seed';
import { trade, type Move } from './flow';

const COUNT = 3000;
const many = (each: (star: number) => number): Float32Array => Float32Array.from({ length: COUNT }, (_, star) => each(star));
const marks = (isOne: (star: number) => boolean): Uint8Array => Uint8Array.from({ length: COUNT }, (_, star) => (isOne(star) ? 1 : 0));

/** From stars all over the screen to a drawing in the middle of it, with some that cannot be seen at each end. */
const move: Move = {
  from: { x: many((star) => hash(star + 0.1) * 1600), y: many((star) => hash(star + 0.2) * 900) },
  to: { x: many((star) => 600 + hash(star + 0.3) * 400), y: many((star) => 200 + hash(star + 0.4) * 500) },
  seen: marks((star) => star % 5 !== 0),
  willBeSeen: marks((star) => star % 3 !== 0),
  tied: marks((star) => star % 97 === 0),
  shared: [],
  home: null
};
const given = trade(move);
const far = (star: number, place: number): number =>
  Math.hypot((move.from.x[star] ?? 0) - (move.to.x[place] ?? 0), (move.from.y[star] ?? 0) - (move.to.y[place] ?? 0));

describe('trading places', () => {
  it('gives every place to one star and leaves none without', () => {
    expect(new Set(given).size).toBe(COUNT);
    expect(Math.min(...given)).toBe(0);
    expect(Math.max(...given)).toBe(COUNT - 1);
  });

  it('leaves alone the ones that have to be themselves', () => {
    given.forEach((star, place) => {
      if (move.tied[place] === 1) expect(star).toBe(place);
    });
  });

  it('puts the stars that are there where they will be seen', () => {
    const free = (sight: Uint8Array): number => sight.reduce((sum, is, star) => sum + (move.tied[star] === 1 ? 0 : is), 0);
    const kept = given.reduce((sum, star, place) => sum + (move.tied[place] === 0 && move.willBeSeen[place] === 1 && move.seen[star] === 1 ? 1 : 0), 0);
    expect(kept).toBe(Math.min(free(move.seen), free(move.willBeSeen)));
  });

  it('keeps together what is together, so nobody goes to the other side', () => {
    const near = given.reduce((sum, star, place) => sum + far(star, place), 0) / COUNT;
    const own = given.reduce((sum, _, place) => sum + far(place, place), 0) / COUNT;
    expect(near).toBeLessThan(own * 0.8);
    // Whoever was on the left of the sky is on the left of the drawing.
    const seenPlaces = [...given.keys()].filter((place) => move.tied[place] === 0 && move.willBeSeen[place] === 1 && move.seen[given[place] ?? 0] === 1);
    const isLeft = (x: number | undefined, middle: number): boolean => (x ?? 0) < middle;
    const agree = seenPlaces.filter((place) => isLeft(move.from.x[given[place] ?? 0], 800) === isLeft(move.to.x[place], 800)).length;
    expect(agree / seenPlaces.length).toBeGreaterThan(0.95);
  });

  it('lets what two drawings have in common go into itself', () => {
    const before = { first: 0, count: 400 };
    const after = { first: 1000, count: 300 };
    const isIn = ({ first, count }: { readonly first: number; readonly count: number }, star: number): boolean => star >= first && star < first + count;
    const all = marks(() => true);
    const both = trade({ ...move, seen: all, willBeSeen: all, tied: marks(() => false), shared: [{ before, after }], home: { before: move.from, after: move.to } });
    for (let place = after.first; place < after.first + after.count; place += 1) expect(isIn(before, both[place] ?? -1)).toBe(true);
    expect(new Set(both).size).toBe(COUNT);
  });
});
