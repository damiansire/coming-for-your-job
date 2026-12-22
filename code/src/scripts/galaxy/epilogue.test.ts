import { describe, expect, it } from 'vitest';
import { flightAt, glintAt, glints, grainOf, pointOf, polarOf, shineAt, turnTo, type Polar, type Room } from './epilogue';

const KEYS = Array.from({ length: 4000 }, (_, key) => key);
const ROOM: Room = { x: 800, y: 220, rx: 640, ry: 126 };

describe('the name set in stars', () => {
  it('is always set the same way', () => {
    expect(KEYS.map(grainOf)).toEqual(KEYS.map(grainOf));
  });

  it('stays readable: most dots are paper, nearly full size and in their place', () => {
    const grains = KEYS.map(grainOf);
    const shareOf = (isSo: (grain: ReturnType<typeof grainOf>) => boolean): number => grains.filter(isSo).length / grains.length;
    expect(shareOf(({ ink }) => ink === 'paper')).toBeGreaterThan(0.75);
    expect(shareOf(({ size }) => size >= 0.8)).toBeGreaterThan(0.75);
    expect(shareOf(({ x, y }) => x === 0 && y === 0)).toBeGreaterThan(0.9);
  });

  it('is not one flat ink either', () => {
    expect(new Set(KEYS.map((key) => grainOf(key).ink)).size).toBeGreaterThan(2);
  });

  it('shines for a moment and rests most of the time', () => {
    const middle = Array.from({ length: 1100 }, (_, tick) => shineAt(0, tick / 100));
    expect(Math.max(...middle)).toBeGreaterThan(0.95);
    expect(middle.filter((light) => light > 0.05).length / middle.length).toBeLessThan(0.1);
  });
});

describe('the stars that flash', () => {
  it('are a few', () => {
    const share = KEYS.filter(glints).length / KEYS.length;
    expect(share).toBeGreaterThan(0.001);
    expect(share).toBeLessThan(0.01);
  });

  it('flash in whole pixels and are dark nearly always', () => {
    const seen = Array.from({ length: 6000 }, (_, tick) => glintAt(7, tick / 100));
    expect(seen.every((size) => Number.isInteger(size) && size >= 0 && size <= 3)).toBe(true);
    expect(Math.max(...seen)).toBe(3);
    expect(seen.filter((size) => size > 0).length / seen.length).toBeLessThan(0.15);
  });
});

describe('the flight of a new star', () => {
  const from: Polar = polarOf({ x: 1110, y: 540 }, ROOM);
  const to: Polar = polarOf({ x: 480, y: 80 }, ROOM);
  const way = Array.from({ length: 101 }, (_, step) => flightAt(step / 100, from, to, 1.25));

  it('sets off from the line it was written on', () => {
    const start = pointOf(flightAt(0, from, to, 1.25), ROOM);
    expect(start.x).toBeCloseTo(1110);
    expect(start.y).toBeCloseTo(540);
  });

  it('ends on its place', () => {
    const end = pointOf(flightAt(1, from, to, 1.25), ROOM);
    expect(end.x).toBeCloseTo(480);
    expect(end.y).toBeCloseTo(80);
  });

  it('never crosses the name', () => {
    expect(Math.min(...way.map(({ reach }) => reach))).toBeGreaterThan(1);
  });

  it('goes with the turn of the galaxy, without ever stepping back', () => {
    for (const [step, { angle }] of way.entries()) expect(angle).toBeGreaterThanOrEqual(way[step - 1]?.angle ?? -Infinity);
  });

  it('goes up before it goes round, so it does not cross what is written over the line', () => {
    // It leaves from the end of the line, and the label is over its other half, up to 80 pixels higher.
    const label = { right: 1110 - 190, top: 540 - 80 };
    const low = way.map((polar) => pointOf(polar, ROOM)).filter(({ y }) => y > label.top);
    expect(low.length).toBeGreaterThan(5);
    for (const { x } of low) expect(x).toBeGreaterThan(label.right);
  });

  it('goes round the name even when its place is right over the line', () => {
    const near: Polar = { angle: from.angle + 0.3, reach: 1.2 };
    expect(flightAt(1, from, near, 1.25).angle - from.angle).toBeCloseTo(Math.PI * 2 + 0.3);
  });

  it('always has some way to go, even to where it already is', () => {
    expect(turnTo(1, 1)).toBeCloseTo(Math.PI * 2);
    expect(turnTo(3, -3)).toBeCloseTo(Math.PI * 2 - 6);
    expect(turnTo(-3, 3)).toBeCloseTo(6);
  });
});
