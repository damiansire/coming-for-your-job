import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { TALK, type Place } from '../../content/galaxy-talk';
import { STAGED } from './theatre';
import { GROUND, isOnTheGround, lapAt, legTo, middleOf, overHisHead, PLACES, solesOf, spreadOf, stanceAt, windAt, type Ground, type Leg, type Stance } from './course';

/** Where he stands on each screen, as the page lays it out. */
const SCREENS: readonly (readonly [string, Ground & { readonly width: number; readonly height: number }])[] = [
  ['an ultrawide', { width: 3396, height: 1355, home: { x: 2536, y: 1096 }, heart: { x: 1400, y: 623 }, him: 488, right: 1.42 }],
  ['a laptop', { width: 1663, height: 875, home: { x: 1345, y: 709 }, heart: { x: 649, y: 402 }, him: 315, right: 0.67 }],
  ['a tablet', { width: 820, height: 1180, home: { x: 668, y: 1081 }, heart: { x: 410, y: 425 }, him: 260, right: 0.24 }],
  ['a phone', { width: 390, height: 844, home: { x: 295, y: 759 }, heart: { x: 195, y: 304 }, him: 186, right: 0.17 }],
  ['a small phone', { width: 360, height: 640, home: { x: 283, y: 564 }, heart: { x: 180, y: 230 }, him: 141, right: 0.2 }],
  ['a phone on its side', { width: 844, height: 390, home: { x: 683, y: 315 }, heart: { x: 329, y: 179 }, him: 140, right: 0.81 }]
];

/** What sticks out of him, from his feet and in his heights: the shoes, the mug, the thermos and the hair. */
const OUTLINE = [[-0.33, 0], [0.33, 0], [-0.33, 0.6], [0.33, 0.6], [-0.2, 1.02], [0.24, 1.02]] as const;

const FRAME = 1 / 60;
const framesOf = ({ seconds }: Leg): readonly number[] => Array.from({ length: Math.ceil(seconds / FRAME) + 1 }, (_, frame) => Math.min(seconds, frame * FRAME));

/** Every place of the talk, in order. One he came back to would be here twice. */
const VISITED = TALK.map(({ place }) => place).filter((place, line, all) => place !== all[line - 1]);
/** Nobody takes him to this one. He finds out that he is in it. */
const FOUND: Place = 'office';
const LEGS: readonly (readonly [Place, Place, Leg])[] = VISITED.flatMap((to, stop) => {
  const from = VISITED[stop - 1];
  const leg = legTo(to);
  return from === undefined || leg === null ? [] : [[from, to, leg] as const];
});
const CHANNELS = ['aside', 'up', 'into', 'size', 'lean', 'sunk', 'held', 'hand', 'adrift'] as const satisfies readonly (keyof Stance)[];

describe('the journey', () => {
  it('goes through every place once, and somebody takes him to each but one', () => {
    expect(VISITED).toHaveLength(new Set(VISITED).size);
    expect([...VISITED].sort()).toEqual(Object.keys(PLACES).sort());
    expect(LEGS.map(([, to]) => to)).toEqual(VISITED.slice(1).filter((place) => place !== FOUND));
  });

  it('does not move him where he finds out that he is, and only the sky changes', () => {
    const before = VISITED[VISITED.indexOf(FOUND) - 1] ?? FOUND;
    expect(PLACES[FOUND].stance).toEqual(PLACES[before].stance);
    expect(PLACES[FOUND].wind).toEqual(PLACES[before].wind);
    expect(PLACES[FOUND].sky).not.toBe(PLACES[before].sky);
    // The colour comes out of the last picture before it, and it is all over the sky while that one is still being looked at.
    const last = TALK[TALK.findIndex(({ place }) => place === FOUND) - 1]?.phrases?.at(-1)?.picture ?? null;
    const [dawning, ...others] = Object.entries(STAGED).filter(([, { dawns }]) => dawns !== undefined);
    expect(others).toEqual([]);
    expect(dawning?.[0]).toBe(last);
    const { dawns, lasts = 0 } = dawning?.[1] ?? {};
    expect((dawns?.at ?? Infinity) + (dawns?.seconds ?? 0)).toBeLessThan(lasts);
  });

  it('starts and ends with him on his planet', () => {
    for (const place of [VISITED.at(0), VISITED.at(-1)]) expect(place !== undefined && isOnTheGround(PLACES[place].stance)).toBe(true);
  });

  it('leaves his planet out of sight everywhere but over it', () => {
    for (const place of VISITED.slice(2, -2)) expect(PLACES[place].stance.sunk).toBe(1);
  });

  it('has a sky in every place where what is written can be read', () => {
    const sheet = readFileSync(new URL('../../styles/tokens.css', import.meta.url), 'utf8');
    const lightOf = (token: string): number => {
      const hex = new RegExp(`--${token}:\\s*#([0-9a-f]{6})`, 'i').exec(sheet)?.[1];
      if (hex === undefined) throw new Error(`No colour for ${token}`);
      const [red = 0, green = 0, blue = 0] = [0, 2, 4].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255).map((part) => (part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4));
      return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    };
    for (const { sky } of Object.values(PLACES)) expect((lightOf('paper') + 0.05) / (lightOf(sky) + 0.05)).toBeGreaterThan(4.5);
  });
});

describe.each(LEGS)('from %s to %s', (from, to, leg) => {
  const stances = framesOf(leg).map((seconds) => stanceAt(leg, PLACES[from].stance, PLACES[to].stance, seconds));

  it('takes him from how he was to how he is going to be', () => {
    for (const channel of CHANNELS) {
      expect(stances.at(0)?.[channel]).toBeCloseTo(PLACES[from].stance[channel], 6);
      expect(stances.at(-1)?.[channel]).toBeCloseTo(PLACES[to].stance[channel], 6);
    }
  });

  it('never jumps', () => {
    for (const [frame, now] of stances.entries()) {
      const before = stances[frame - 1];
      if (before === undefined) continue;
      for (const channel of ['aside', 'up', 'into', 'size', 'sunk'] as const) expect(Math.abs(now[channel] - before[channel])).toBeLessThan(0.05);
      expect(Math.abs(now.lean - before.lean)).toBeLessThan(2.5);
    }
  });

  it('has her hand under him whenever he is off the ground', () => {
    for (const { up, into, held } of stances) if (up > 0.05 || into > 0.05) expect(held).toBeGreaterThan(0.7);
  });

  it('changes the sky before he gets there, and never back', () => {
    const spreads = framesOf(leg).map((seconds) => spreadOf(leg, seconds));
    if (PLACES[from].sky === PLACES[to].sky) {
      expect(leg.sky).toBeNull();
      return;
    }
    expect(spreads.at(0)).toBe(0);
    expect(spreads.at(-1)).toBe(1);
    for (const [frame, spread] of spreads.entries()) expect(spread).toBeGreaterThanOrEqual(spreads[frame - 1] ?? 0);
  });

  it('finds the wind of one place and leaves that of the other', () => {
    for (const [seconds, place] of [[0, from], [leg.seconds, to]] as const) {
      const wind = windAt(leg, PLACES[from].wind, PLACES[to].wind, seconds);
      expect(wind.x).toBeCloseTo(PLACES[place].wind.x, 6);
      expect(wind.y).toBeCloseTo(PLACES[place].wind.y, 6);
    }
  });

  it('has everything that happens to him happen on the way, in order', () => {
    for (const moments of [leg.blows, leg.looks]) {
      const times = moments.map(({ at }) => at);
      expect(times).toEqual([...times].sort((one, other) => one - other));
      for (const at of times) expect(at).toBeLessThan(leg.seconds);
    }
    expect(lapAt(leg, 0)).toBe(0);
    expect([0, 1]).toContain(lapAt(leg, leg.seconds));
  });

  it.each(SCREENS)('never takes any of him off the screen of %s', (_, screen) => {
    const outline = stances.flatMap((stance) => {
      const soles = solesOf(stance, screen);
      const turn = (stance.lean * Math.PI) / 180;
      const tall = screen.him * stance.size;
      return OUTLINE.map(([x, up]) => ({ x: soles.x + (x * Math.cos(turn) + up * Math.sin(turn)) * tall, y: soles.y + (x * Math.sin(turn) - up * Math.cos(turn)) * tall }));
    });
    // The tip of his hair may touch the edge.
    const touch = 0.03 * screen.him;
    expect(Math.min(...outline.map(({ x }) => x))).toBeGreaterThan(-touch);
    expect(Math.max(...outline.map(({ x }) => x))).toBeLessThan(screen.width + touch);
    expect(Math.min(...outline.map(({ y }) => y))).toBeGreaterThan(-touch);
    expect(Math.max(...outline.map(({ y }) => y))).toBeLessThan(screen.height);
  });
});

describe.each(SCREENS)('where he is on %s', (_, screen) => {
  it('has his soles on his planet when he is on it', () => {
    expect(solesOf(GROUND, screen).x).toBeCloseTo(screen.home.x, 6);
    expect(solesOf(GROUND, screen).y).toBeCloseTo(screen.home.y, 6);
    expect(overHisHead(GROUND, screen)).toEqual({ x: 0, y: 0 });
  });

  it('has him in the middle of her when he has gone all the way in', () => {
    const { x, y } = middleOf({ ...GROUND, up: 0.4, into: 1, size: 0.1 }, screen);
    expect(x).toBeCloseTo(screen.heart.x, 6);
    expect(y).toBeCloseTo(screen.heart.y, 6);
  });

  it('keeps what he says as far over his head as on his planet', () => {
    for (const place of VISITED) {
      const stance = { ...PLACES[place].stance, lean: 0 };
      const head = solesOf(stance, screen).y - stance.size * screen.him;
      expect(overHisHead(stance, screen).y).toBeCloseTo(head - (screen.home.y - screen.him), 6);
    }
  });
});
