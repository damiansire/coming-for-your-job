import { describe, expect, it } from 'vitest';
import { onTally, tally, type TallyName } from './cue';

interface Heard {
  readonly name: TallyName;
  readonly amount: number;
}

// The module keeps totals for the whole visit, so each test reads what changed against what it found.
const collect = (): { seen: Heard[]; stop: () => void } => {
  const seen: Heard[] = [];
  return { seen, stop: onTally((amount, name) => seen.push({ name, amount })) };
};
const sumOf = (seen: readonly Heard[], name: TallyName): number =>
  seen.filter((heard) => heard.name === name).reduce((sum, heard) => sum + heard.amount, 0);

describe('tally', () => {
  it('hands a late subscriber everything that happened before it loaded', () => {
    tally('main-held-ms', 1400);
    tally('balls-dropped', 3);
    tally('main-held-ms', 12);
    const late = collect();
    expect(sumOf(late.seen, 'main-held-ms')).toBe(1412);
    expect(sumOf(late.seen, 'balls-dropped')).toBe(3);
    late.stop();
  });

  it('keeps one total per counter, however many times it fires', () => {
    for (let i = 0; i < 500; i++) tally('accent-taps');
    const late = collect();
    expect(late.seen.filter((heard) => heard.name === 'accent-taps')).toHaveLength(1);
    expect(sumOf(late.seen, 'accent-taps')).toBe(500);
    late.stop();
  });

  it('tells a subscriber about what happens next, once', () => {
    const listener = collect();
    const before = sumOf(listener.seen, 'stamps-used');
    tally('stamps-used');
    expect(sumOf(listener.seen, 'stamps-used')).toBe(before + 1);
    listener.stop();
  });

  it('stops telling after the unsubscribe', () => {
    const listener = collect();
    listener.stop();
    const length = listener.seen.length;
    tally('regressions-caught');
    expect(listener.seen).toHaveLength(length);
  });
});
