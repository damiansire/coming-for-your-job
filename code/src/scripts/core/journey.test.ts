import { describe, expect, it } from 'vitest';
import { between, readSight, writeSight, type Sight } from './journey';

const cover: Sight = {
  width: 1663, height: 875,
  planet: { at: { x: 1347, y: 979 }, radius: 269, line: 5.2 },
  him: { feet: { x: 1347, y: 718 }, height: 315 },
  galaxy: { heart: { x: 698, y: 367 }, radius: 665, spin: 0.7 }
};
const talks: Sight = {
  width: 1663, height: 875,
  planet: { at: { x: 779, y: 2485 }, radius: 1750, line: 3.9 },
  him: { feet: { x: 1213, y: 801 }, height: 315 },
  galaxy: { heart: { x: 831, y: 455 }, radius: 765, spin: 0.4 }
};

const expectSame = (one: Sight, other: Sight): void => {
  expect(one.planet.at.x).toBeCloseTo(other.planet.at.x, 4);
  expect(one.planet.at.y).toBeCloseTo(other.planet.at.y, 4);
  expect(one.planet.radius).toBeCloseTo(other.planet.radius, 4);
  expect(one.him.feet).toEqual(other.him.feet);
  expect(one.galaxy.radius).toBeCloseTo(other.galaxy.radius, 4);
};

describe('the zoom from the cover to the talks', () => {
  it('starts on one picture and ends on the other', () => {
    expectSame(between(cover, talks, 0), cover);
    expectSame(between(cover, talks, 1), talks);
  });

  it('only ever gets closer, with his feet on the ground all the way', () => {
    let last = 0;
    for (let share = 0; share <= 1; share += 0.05) {
      const { planet, him } = between(cover, talks, share);
      expect(planet.radius).toBeGreaterThan(last);
      last = planet.radius;
      const gap = Math.hypot(him.feet.x - planet.at.x, him.feet.y - planet.at.y) - planet.radius;
      expect(gap).toBeGreaterThan(-20);
      expect(gap).toBeLessThan(5);
    }
  });
});

describe('what the cover leaves written', () => {
  const text = writeSight(cover, 1000);

  it('comes back as it was', () => {
    expect(readSight(text, 1500, 1663, 875)).toEqual(cover);
  });

  it.each([
    ['is missing', null, 1500, 1663],
    ['is broken', '{"sight":', 1500, 1663],
    ['lacks a piece', '{"sight":{"width":1663,"height":875},"now":1000}', 1500, 1663],
    ['is old', text, 60_000, 1663],
    ['is from a window of another size', text, 1500, 900]
  ])('is not used when it %s', (_why, written, now, width) => {
    const quiet = console.error;
    console.error = () => undefined;
    expect(readSight(written, now, width, 875)).toBeNull();
    console.error = quiet;
  });
});
