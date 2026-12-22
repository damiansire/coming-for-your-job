import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { keepGoingUnseen, UNSEEN_TICK_MS, type Metronome } from './unseen';

const metronome: Metronome = (beat, ms) => {
  const timer = setInterval(beat, ms);
  return () => clearInterval(timer);
};

describe('a tab nobody is looking at', () => {
  let ticks: number;
  let threshold: number;
  let isNeeded: boolean;
  let page: { hidden: boolean; addEventListener: (type: string, listener: () => void) => void };
  let turnTo: (hidden: boolean) => void;

  beforeEach(() => {
    vi.useFakeTimers();
    ticks = 0;
    threshold = 0;
    isNeeded = true;
    const listeners: (() => void)[] = [];
    page = { hidden: false, addEventListener: (_type, listener) => listeners.push(listener) };
    turnTo = (hidden) => {
      page.hidden = hidden;
      for (const listener of listeners) listener();
    };
    const clock = { tick: () => (ticks += 1), lagSmoothing: (ms: number) => (threshold = ms) };
    keepGoingUnseen(clock, page, () => isNeeded, metronome);
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('leaves the clock to the browser while it is seen', () => {
    vi.advanceTimersByTime(1000);
    expect(ticks).toBe(0);
  });

  it('moves the clock while it is hidden, and lets go when it is back', () => {
    turnTo(true);
    vi.advanceTimersByTime(UNSEEN_TICK_MS * 10);
    expect(ticks).toBe(10);
    turnTo(false);
    vi.advanceTimersByTime(1000);
    expect(ticks).toBe(10);
  });

  it('counts a whole second between ticks as time that passed, only while hidden', () => {
    turnTo(true);
    expect(threshold).toBeGreaterThan(1000);
    turnTo(false);
    expect(threshold).toBe(500);
  });

  it('rests when there is nothing to hear', () => {
    isNeeded = false;
    turnTo(true);
    vi.advanceTimersByTime(1000);
    expect(ticks).toBe(0);
  });
});
