import { describe, expect, it } from 'vitest';
import { letterTimes, spread } from './typing';

describe('a line that writes itself', () => {
  it('starts at once, goes forward and fits in the time of the voice', () => {
    const times = letterTimes('Hablás con todos. Con vos también.', 1500);
    expect(times).toHaveLength(34);
    expect(times[0]).toBe(0);
    for (let index = 1; index < times.length; index += 1) expect(times[index]).toBeGreaterThan(times[index - 1] ?? 0);
    expect(times.at(-1)).toBeLessThan(1500);
  });

  it('waits on a stop longer than on a letter', () => {
    const times = letterTimes('ab. cd', 600);
    const afterLetter = (times[1] ?? 0) - (times[0] ?? 0);
    const afterStop = (times[3] ?? 0) - (times[2] ?? 0);
    expect(afterStop).toBeGreaterThan(afterLetter * 5);
  });

  it('never crawls behind a slow voice', () => {
    expect(letterTimes('Siempre', 60_000).at(-1)).toBeLessThan(1000);
  });
});

describe('time to look at each picture', () => {
  it('opens the silences and leaves the words at their speed', () => {
    const pace = spread([0, 900, 2000], 3500, [0, 2600, 2600]);
    expect(pace.spoken).toEqual([900, 1100, 1500]);
    expect(pace.starts).toEqual([0, 900, 3500]);
    expect(pace.ms).toBe(5000);
  });

  it('leaves alone a phrase that already takes its time', () => {
    expect(spread([0, 3000], 4000, [2600, 2600])).toEqual({ starts: [0, 3000], spoken: [3000, 1000], ms: 4000 });
  });
});
