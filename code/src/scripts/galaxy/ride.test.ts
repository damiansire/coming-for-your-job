import { describe, expect, it } from 'vitest';
import { discThrough, farthest, momentAt, RIDE_SECONDS, spotOn, spreadAt, TIMES, type Disc, type Way } from './ride';
import { berthOf, whirlAt } from './whirl';

const VIEWS = {
  wide: { heart: { x: 0.46, y: 0.42 }, view: { tilt: 0.44, lean: -0.1 }, dip: 0.55 },
  tall: { heart: { x: 0.48, y: 0.4 }, view: { tilt: 1.15, lean: 0 }, dip: 0.38 }
} as const;

const way = (shape: keyof typeof VIEWS, width: number, height: number, x: number, y: number, him: number): Way => {
  const { heart, view, dip } = VIEWS[shape];
  return { width, height, heart: { x: width * heart.x, y: height * heart.y }, home: { x, y }, him, view, dip };
};

/** Where he stands on each screen, as the page lays it out. */
const SCREENS: readonly (readonly [string, Way])[] = [
  ['an ultrawide', way('wide', 3396, 1355, 2749, 1096, 488)],
  ['a laptop', way('wide', 1663, 875, 1345, 709, 315)],
  ['a tablet', way('tall', 820, 1180, 668, 1081, 260)],
  ['a phone', way('tall', 390, 844, 295, 759, 186)],
  ['a small phone', way('tall', 360, 640, 283, 564, 141)],
  ['a phone on its side', way('wide', 844, 390, 683, 315, 140)]
];

/** What sticks out of him, from his feet and in his heights: the shoes, the mug, the thermos and the hair. */
const OUTLINE = [[-0.33, 0], [0.33, 0], [-0.33, 0.6], [0.33, 0.6], [-0.2, 1.02], [0.24, 1.02]] as const;

const FRAME = 1 / 60;
const FRAMES = Array.from({ length: Math.ceil(RIDE_SECONDS / FRAME) + 1 }, (_, frame) => Math.min(RIDE_SECONDS, frame * FRAME));

describe.each(SCREENS)('the ride on %s', (_, screen) => {
  const disc: Disc = discThrough(screen);
  const moments = FRAMES.map((seconds) => momentAt(disc, seconds));

  it('starts and ends with him standing on his planet', () => {
    for (const seconds of [0, TIMES.picks, TIMES.lands, RIDE_SECONDS]) {
      const { feet, size, lean } = momentAt(disc, seconds);
      expect(feet.x).toBeCloseTo(screen.home.x, 3);
      expect(feet.y).toBeCloseTo(screen.home.y, 3);
      expect(size).toBeCloseTo(1, 6);
      expect(Math.abs(lean)).toBeLessThan(1);
    }
  });

  it('never takes any of him off the screen', () => {
    for (const { feet, size, lean } of moments) {
      const turn = (lean * Math.PI) / 180;
      const tall = screen.him * size;
      for (const [x, up] of OUTLINE) {
        const at = { x: feet.x + (x * Math.cos(turn) + up * Math.sin(turn)) * tall, y: feet.y + (x * Math.sin(turn) - up * Math.cos(turn)) * tall };
        expect(at.x).toBeGreaterThanOrEqual(0);
        expect(at.x).toBeLessThanOrEqual(screen.width);
        expect(at.y).toBeGreaterThanOrEqual(0);
        expect(at.y).toBeLessThanOrEqual(screen.height);
      }
    }
  });

  it('never jumps, not even when the arm lets go of him', () => {
    for (const [frame, { feet, size, lean }] of moments.entries()) {
      const before = moments[frame - 1];
      if (before === undefined) continue;
      expect(Math.hypot(feet.x - before.feet.x, feet.y - before.feet.y)).toBeLessThan(screen.him * 0.16);
      expect(Math.abs(size - before.size)).toBeLessThan(0.03);
      expect(Math.abs(lean - before.lean)).toBeLessThan(3);
    }
  });

  it('takes him from his planet to the day, the heart and the night, and never back', () => {
    const places = moments.map(({ around }) => around).filter((around, frame, all) => around !== all[frame - 1]);
    expect(places).toEqual(['planet', 'day', 'heart', 'night']);
  });

  it('has his planet out of sight while the sky changes, and back before he lands', () => {
    for (const [frame, { sunk, dark }] of moments.entries()) if (dark > 0 && dark < 1 && (FRAMES[frame] ?? 0) < TIMES.rises[0]) expect(sunk).toBe(1);
    expect(momentAt(disc, TIMES.lands).sunk).toBe(0);
  });

  it('holds him by the feet until it lets go', () => {
    for (const [frame, { feet, reach, angle, unrolled }] of moments.entries()) {
      const seconds = FRAMES[frame] ?? 0;
      if (seconds < TIMES.unrolls[1] || seconds > TIMES.lets) continue;
      const end = spotOn(disc, reach, angle);
      expect(unrolled).toBe(1);
      expect(Math.hypot(end.x - feet.x, end.y - feet.y)).toBeLessThan(0.001);
    }
  });

  it('has stars all around his feet while it carries him, and none over his face', () => {
    const arm = Array.from({ length: 3000 }, (_unused, key) => berthOf(key)).filter(({ part }) => part === 'arm');
    for (let seconds = 1.2; seconds < TIMES.lets; seconds += 0.25) {
      const moment = momentAt(disc, seconds);
      const tall = screen.him * moment.size;
      const stars = arm.map((berth) => whirlAt(berth, disc, moment, seconds)).filter(({ shown }) => shown > 0.2);
      const near = stars.filter(({ x, y }) => Math.hypot(x - moment.feet.x, y - moment.feet.y) < tall * 0.4);
      expect(near.filter(({ x }) => x < moment.feet.x).length).toBeGreaterThan(20);
      expect(near.filter(({ x }) => x > moment.feet.x).length).toBeGreaterThan(20);
      // As he sees it: from his feet up, his chin is at half of his height.
      const turn = (moment.lean * Math.PI) / 180;
      const overHisFace = stars.filter(({ x, y, isInFront }) => {
        const dx = (x - moment.feet.x) / tall;
        const dy = (y - moment.feet.y) / tall;
        return isInFront && Math.abs(dx * Math.cos(turn) + dy * Math.sin(turn)) < 0.24 && dx * Math.sin(turn) - dy * Math.cos(turn) > 0.52;
      });
      expect(overHisFace).toEqual([]);
    }
  });
});

describe('a colour that spreads from the heart', () => {
  const places = Array.from({ length: 21 }, (_, away) => Array.from({ length: 24 }, (_unused, turn) => ({ away: away / 20, bearing: (turn / 24) * Math.PI * 2 }))).flat();

  it('is nowhere before it starts, and everywhere when it is done', () => {
    for (const { away, bearing } of places) {
      expect(spreadAt(away, bearing, 0)).toBe(0);
      expect(spreadAt(away, bearing, 1)).toBe(1);
    }
  });

  it('only grows', () => {
    for (const { away, bearing } of places) {
      const grown = Array.from({ length: 51 }, (_, step) => spreadAt(away, bearing, step / 50));
      for (const [step, share] of grown.entries()) expect(share).toBeGreaterThanOrEqual(grown[step - 1] ?? 0);
    }
  });

  it('starts in the heart', () => {
    expect(spreadAt(0, 0, 0.3)).toBe(1);
    expect(spreadAt(1, 0, 0.3)).toBe(0);
  });

  it('is measured up to the corner that is farthest from the heart', () => {
    expect(farthest({ ...way('wide', 100, 100, 0, 0, 1), heart: { x: 70, y: 60 } })).toBeCloseTo(Math.hypot(70, 60));
  });
});
