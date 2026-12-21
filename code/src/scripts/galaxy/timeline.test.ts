import { describe, expect, it } from 'vitest';
import { LANGS, TALK } from '../../content/galaxy-talk';
import { stretchOf } from './timeline';

describe('the line of how much is left', () => {
  it.each(LANGS)('starts empty and ends full (%s)', (lang) => {
    expect(stretchOf(-1, lang)).toEqual({ from: 0, to: 0, ms: 0 });
    expect(stretchOf(0, lang).from).toBe(0);
    expect(stretchOf(TALK.length - 1, lang).to).toBeCloseTo(1, 10);
  });

  it.each(LANGS)('goes on with no jumps and no going back (%s)', (lang) => {
    TALK.forEach((_, index) => {
      const here = stretchOf(index, lang);
      expect(here.to).toBeGreaterThan(here.from);
      if (index > 0) expect(here.from).toBeCloseTo(stretchOf(index - 1, lang).to, 10);
    });
  });

  it.each(LANGS)('gives a long line more room than a one-word answer (%s)', (lang) => {
    const width = (index: number): number => stretchOf(index, lang).to - stretchOf(index, lang).from;
    const fear = TALK.findIndex((beat) => beat.who === 'him' && beat.sky === 'fear' && (beat.phrases?.length ?? 0) > 3);
    const always = 1;
    expect(width(fear)).toBeGreaterThan(width(always) * 4);
  });
});
