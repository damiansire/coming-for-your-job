import { describe, expect, it } from 'vitest';
import { COOL_PER_SECOND, createHeat, FROWN_AT, MAX_HEAT, TURN_AWAY_AT, TURN_BACK_AT } from './heat';

const poked = (count: number, at = 0): ReturnType<typeof createHeat> => {
  const heat = createHeat();
  for (let i = 0; i < count; i++) heat.poke(at);
  return heat;
};

describe('heat', () => {
  it('rises by one per poke and cools at the stated rate', () => {
    const heat = poked(3);
    expect(heat.level(0)).toBe(3);
    expect(heat.level(2000)).toBeCloseTo(3 - 2 * COOL_PER_SECOND);
  });

  it('never goes below zero', () => {
    expect(poked(1).level(60000)).toBe(0);
  });

  it('frowns at 4 and turns his back at 8', () => {
    expect(poked(FROWN_AT - 1).mood(0)).toBe('calm');
    expect(poked(FROWN_AT).mood(0)).toBe('frown');
    expect(poked(TURN_AWAY_AT - 1).mood(0)).toBe('frown');
    expect(poked(TURN_AWAY_AT).mood(0)).toBe('turned');
  });

  it('stays turned until well below the threshold, so he cannot flicker', () => {
    const heat = poked(TURN_AWAY_AT);
    const justBelowTurnAway = (0.5 / COOL_PER_SECOND) * 1000;
    expect(heat.mood(justBelowTurnAway)).toBe('turned');
    const pastTurnBack = ((TURN_AWAY_AT - TURN_BACK_AT + 0.01) / COOL_PER_SECOND) * 1000;
    expect(heat.mood(pastTurnBack)).toBe('frown');
  });

  it('twenty fast pokes hit the cap, so the wait stays bounded', () => {
    const heat = poked(20);
    expect(heat.level(0)).toBe(MAX_HEAT);
    expect(heat.mood(0)).toBe('turned');
    const allCalm = ((MAX_HEAT - FROWN_AT + 0.1) / COOL_PER_SECOND) * 1000;
    expect(heat.mood(allCalm)).toBe('calm');
  });

  it('secondsToNextMood lands past the next change, and is null when calm', () => {
    const heat = poked(TURN_AWAY_AT);
    const first = heat.secondsToNextMood(0);
    const firstMs = (first ?? 0) * 1000;
    expect(heat.mood(firstMs)).toBe('frown');
    const secondMs = firstMs + (heat.secondsToNextMood(firstMs) ?? 0) * 1000;
    expect(heat.mood(secondMs)).toBe('calm');
    expect(heat.secondsToNextMood(secondMs)).toBeNull();
  });

  it('reset leaves him calm', () => {
    const heat = poked(9);
    heat.reset();
    expect(heat.level(0)).toBe(0);
    expect(heat.mood(0)).toBe('calm');
  });
});
