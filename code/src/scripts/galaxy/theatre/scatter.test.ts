import { describe, expect, it } from 'vitest';
import { scatter, spacing, type Region } from './scatter';

const RADIUS = 60;
const round: Region = { left: -RADIUS, top: -RADIUS, width: RADIUS * 2, height: RADIUS * 2, area: Math.PI * RADIUS * RADIUS, depth: (x, y) => RADIUS - Math.hypot(x, y) };

/** The generator to its end: here nobody is in a hurry. */
function placesIn(region: Region, count: number): readonly (readonly [number, number])[] {
  const work = scatter(region, count, 7);
  let step = work.next();
  while (step.done !== true) step = work.next();
  const places = step.value;
  return Array.from({ length: count }, (_, star) => [places[star * 2] ?? 0, places[star * 2 + 1] ?? 0]);
}

describe.each([12, 90, 600])('%i stars in a disc', (count) => {
  const places = placesIn(round, count);

  it('are all in it', () => {
    for (const [x, y] of places) expect(Math.hypot(x, y)).toBeLessThanOrEqual(RADIUS);
  });

  it('are spread evenly: none is on top of another', () => {
    const apart = spacing(round.area, count);
    const nearest = places.map(([x, y], star) => Math.min(...places.filter((_, other) => other !== star).map(([ox, oy]) => Math.hypot(x - ox, y - oy))));
    expect(Math.min(...nearest)).toBeGreaterThan(apart * 0.5);
    expect(nearest.reduce((sum, one) => sum + one, 0) / count).toBeGreaterThan(apart * 0.8);
  });
});

it('puts them in a row when there is no room for anything else', () => {
  const thread: Region = { left: 0, top: 0, width: 100, height: 0.001, area: 0.1, depth: () => -1 };
  expect(placesIn(thread, 4)).toEqual([[12.5, 0.0005], [37.5, 0.0005], [62.5, 0.0005], [87.5, 0.0005]].map(([x = 0, y = 0]) => [expect.closeTo(x), expect.closeTo(y)]));
});
