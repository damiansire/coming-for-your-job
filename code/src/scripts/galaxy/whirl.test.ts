import { describe, expect, it } from 'vitest';
import { discThrough, momentAt, TIMES, type Way } from './ride';
import { berthOf, whirlAt } from './whirl';

const SCREEN: Way = { width: 1663, height: 875, heart: { x: 765, y: 367 }, home: { x: 1345, y: 709 }, him: 315, view: { tilt: 0.44, lean: -0.1 }, dip: 0.55 };
const BERTHS = Array.from({ length: 6000 }, (_, key) => berthOf(key));

describe('the stars that carry him', () => {
  const disc = discThrough(SCREEN);

  it('always take the same place', () => {
    expect(BERTHS).toEqual(BERTHS.map((_, key) => berthOf(key)));
  });

  it('are mostly the arm he stands on', () => {
    const share = BERTHS.filter(({ part }) => part === 'arm').length / BERTHS.length;
    expect(share).toBeGreaterThan(0.55);
    expect(share).toBeLessThan(0.65);
  });

  it('go from one end of the arm to the other without being seen to jump', () => {
    const step = 1 / 60;
    let jumps = 0;
    for (const berth of BERTHS.slice(0, 600)) {
      for (let seconds = 1.2; seconds < TIMES.lets; seconds += step) {
        const before = whirlAt(berth, disc, momentAt(disc, seconds), seconds);
        const after = whirlAt(berth, disc, momentAt(disc, seconds + step), seconds + step);
        if (Math.hypot(after.x - before.x, after.y - before.y) < SCREEN.him * 0.25) continue;
        jumps += 1;
        expect(before.shown).toBeLessThan(0.15);
        expect(after.shown).toBeLessThan(0.15);
      }
    }
    expect(jumps).toBeGreaterThan(50);
  });

  it('leave a trail only while the disc turns, and behind them', () => {
    const loose = BERTHS.filter(({ part }) => part === 'loose');
    expect(loose.length).toBeGreaterThan(500);
    for (const berth of loose.slice(0, 50)) {
      expect(whirlAt(berth, disc, momentAt(disc, 0), 0).tail).toBeNull();
      const seconds = 3.5;
      const now = whirlAt(berth, disc, momentAt(disc, seconds), seconds);
      const next = whirlAt(berth, disc, momentAt(disc, seconds + 0.02), seconds + 0.02);
      const { tail } = now;
      if (tail === null) throw new Error('It is turning at its fastest and leaves no trail');
      expect((next.x - now.x) * (now.x - tail.x) + (next.y - now.y) * (now.y - tail.y)).toBeGreaterThan(0);
    }
  });

  it('are all still in the heart before the arm comes out for him', () => {
    const start = momentAt(disc, 0);
    const arm = BERTHS.filter(({ part }) => part === 'arm').map((berth) => whirlAt(berth, disc, start, 0));
    const reaches = arm.map(({ x, y }) => Math.hypot(x - SCREEN.home.x, y - SCREEN.home.y));
    expect(Math.min(...reaches)).toBeGreaterThan(SCREEN.him);
  });
});
