import { describe, expect, it } from 'vitest';
import { aroundHim, flightAt, glintAt, glints, grainOf, pointOf, polarOf, shineAt, turnTo, type Polar, type Room, type Standing } from './epilogue';
import type { Point } from './shapes';

const KEYS = Array.from({ length: 4000 }, (_, key) => key);
const ROOM: Room = { x: 800, y: 220, rx: 640, ry: 126 };

describe('the question set in stars', () => {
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

describe('the turn a new star gives round him', () => {
  // On a wide screen the line is beside him, and on a phone it is over his head.
  const laptop = { him: { x: 1345, y: 709, tall: 315, beside: 302 }, from: { x: 1093, y: 525 } };
  const phone = { him: { x: 295, y: 759, tall: 186, beside: 79 }, from: { x: 351, y: 397 } };
  const wayOf = ({ from, him }: { readonly from: Point; readonly him: Standing }) => Array.from({ length: 201 }, (_, step) => aroundHim(step / 200, from, him));

  it.each([['on a laptop', laptop], ['on a phone', phone]])('starts on the line and ends over his head, %s', (_, { from, him }) => {
    const start = aroundHim(0, from, him);
    const end = aroundHim(1, from, him);
    expect(start.x).toBeCloseTo(from.x);
    expect(start.y).toBeCloseTo(from.y);
    expect(end.y).toBeLessThan(him.y - him.tall);
  });

  it.each([['on a laptop', laptop], ['on a phone', phone]])('goes by both sides of him, behind him and in front, %s', (_, where) => {
    const way = wayOf(where).slice(60);
    const { x, y, tall } = where.him;
    // By the second side it is already climbing over his head.
    const isBesideHim = ({ y: at }: Point): boolean => at < y && at > y - tall * 1.25;
    expect(way.some((pass) => isBesideHim(pass) && pass.x < x - tall * 0.3)).toBe(true);
    expect(way.some((pass) => isBesideHim(pass) && pass.x > x + tall * 0.3)).toBe(true);
    const acrossHim = way.filter((pass) => isBesideHim(pass) && Math.abs(pass.x - x) < tall * 0.15);
    expect(acrossHim.some(({ isInFront }) => isInFront)).toBe(true);
    expect(acrossHim.some(({ isInFront }) => !isInFront)).toBe(true);
  });

  // How far its points reach from its middle.
  const REACH = 13;
  it.each([
    { width: 390, height: 844, ...phone },
    { width: 412, height: 700, him: { x: 327, y: 621, tall: 154, beside: 69 }, from: { x: 372, y: 300 } },
    { width: 375, height: 553, him: { x: 302, y: 478, tall: 130, beside: 57 }, from: { x: 335, y: 246 } },
    { width: 320, height: 454, him: { x: 268, y: 388, tall: 82, beside: 36 }, from: { x: 280, y: 211 } }
  ])('never leaves the screen of a phone of $width by $height', ({ width, ...where }) => {
    for (const { x } of wayOf(where)) {
      expect(x).toBeGreaterThan(REACH);
      expect(x).toBeLessThan(width - REACH);
    }
  });

  it('never goes over what is under his feet', () => {
    for (const where of [laptop, phone]) for (const { y } of wayOf(where)) expect(y).toBeLessThan(where.him.y + 1);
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

  it('never crosses the question', () => {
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

  it('goes round the question even when its place is right over the line', () => {
    const near: Polar = { angle: from.angle + 0.3, reach: 1.2 };
    expect(flightAt(1, from, near, 1.25).angle - from.angle).toBeCloseTo(Math.PI * 2 + 0.3);
  });

  it('always has some way to go, even to where it already is', () => {
    expect(turnTo(1, 1)).toBeCloseTo(Math.PI * 2);
    expect(turnTo(3, -3)).toBeCloseTo(Math.PI * 2 - 6);
    expect(turnTo(-3, 3)).toBeCloseTo(6);
  });
});
