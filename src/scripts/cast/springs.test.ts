import { describe, expect, it } from 'vitest';
import { advance, clamp, createSpringLoop, isSettled, landOnTarget, MAX_STEP_SECONDS, spring, type Rig, type Ticker } from './springs';

const FRAME = 1 / 60;

const settleTime = (k: number, d: number, kick: number): number => {
  const s = spring(k, d);
  s.v = kick;
  let elapsed = 0;
  while (!isSettled([s]) && elapsed < 30) {
    advance([s], FRAME);
    elapsed += FRAME;
  }
  return elapsed;
};

describe('spring', () => {
  it('oscillates past the target before it comes to rest, which is the jelly', () => {
    const s = spring(260, 11);
    s.v = 6;
    const seen: number[] = [];
    for (let i = 0; i < 90; i++) {
      advance([s], FRAME);
      seen.push(s.x);
    }
    expect(Math.max(...seen)).toBeGreaterThan(0);
    expect(Math.min(...seen)).toBeLessThan(0);
  });

  it('every spring from the recipe settles after one hard kick', () => {
    const recipes: readonly (readonly [number, number, number])[] = [
      [260, 11, 6.5],
      [130, 10, 420],
      [200, 10, 200],
      [170, 9, 400],
      [170, 12, 300],
      [90, 5, 80]
    ];
    for (const [k, d, kick] of recipes) expect(settleTime(k, d, kick)).toBeLessThan(5);
  });

  it('a very long frame cannot blow up the integration', () => {
    const s = spring(260, 11);
    s.v = 6;
    for (let i = 0; i < 20; i++) advance([s], 5);
    expect(Number.isFinite(s.x)).toBe(true);
    expect(Math.abs(s.x)).toBeLessThan(1);
  });

  it('a long frame moves exactly as far as one capped step', () => {
    const capped = spring();
    const huge = spring();
    capped.v = huge.v = 10;
    advance([capped], MAX_STEP_SECONDS);
    advance([huge], 3);
    expect(huge.x).toBe(capped.x);
  });

  it('follows a moved target and landOnTarget leaves nothing behind', () => {
    const s = spring(170, 12);
    s.t = 10;
    advance([s], FRAME);
    expect(isSettled([s])).toBe(false);
    landOnTarget([s]);
    expect(s.x).toBe(10);
    expect(s.v).toBe(0);
    expect(isSettled([s])).toBe(true);
  });

  it('clamp holds both ends', () => {
    expect(clamp(5, 0, 1)).toBe(1);
    expect(clamp(-5, 0, 1)).toBe(0);
    expect(clamp(0.5, 0, 1)).toBe(0.5);
  });
});

function fakeTicker(): { ticker: Ticker; beat: (ms?: number) => void; listeners: () => number } {
  const callbacks = new Set<(time: number, deltaMs: number) => void>();
  return {
    ticker: { add: (cb) => callbacks.add(cb), remove: (cb) => callbacks.delete(cb) },
    beat: (ms = 16) => {
      for (const cb of [...callbacks]) cb(0, ms);
    },
    listeners: () => callbacks.size
  };
}

describe('spring loop', () => {
  it('adds itself to the ticker once and leaves when every rig is done', () => {
    const { ticker, beat, listeners } = fakeTicker();
    const loop = createSpringLoop(ticker, () => 0);
    let frames = 2;
    const rig: Rig = { tick: () => --frames > 0 };
    loop.wake(rig);
    loop.wake(rig);
    expect(listeners()).toBe(1);
    expect(loop.awakeCount()).toBe(1);
    beat();
    expect(loop.isRunning()).toBe(true);
    beat();
    expect(loop.isRunning()).toBe(false);
    expect(listeners()).toBe(0);
  });

  it('a slept rig stops getting frames and the ticker sleeps with it', () => {
    const { ticker, beat, listeners } = fakeTicker();
    const loop = createSpringLoop(ticker, () => 0);
    let frames = 0;
    const rig: Rig = {
      tick: () => {
        frames += 1;
        return true;
      }
    };
    loop.wake(rig);
    beat();
    loop.sleep(rig);
    beat();
    expect(frames).toBe(1);
    expect(listeners()).toBe(0);
  });

  it('keeps other rigs alive when one finishes, and converts ms to seconds', () => {
    const { ticker, beat } = fakeTicker();
    const loop = createSpringLoop(ticker, () => 7);
    const seen: (readonly [number, number])[] = [];
    const quick: Rig = { tick: () => false };
    const slow: Rig = {
      tick: (dt, now) => {
        seen.push([dt, now]);
        return true;
      }
    };
    loop.wake(quick);
    loop.wake(slow);
    beat(20);
    beat(20);
    expect(loop.awakeCount()).toBe(1);
    expect(seen).toEqual([
      [0.02, 7],
      [0.02, 7]
    ]);
  });
});
