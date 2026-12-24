import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LANGS, TALK, WRITTEN } from './galaxy-talk';
import voices from './galaxy-voices.json';

describe('the talk with the galaxy', () => {
  it('opens with him asking and closes on his name', () => {
    expect(TALK[0]?.who).toBe('him');
    expect(TALK.at(-1)?.sky).toBe('name');
    expect(TALK.filter((beat) => beat.sky === 'name')).toHaveLength(1);
  });

  it('says every line in both languages, short enough to read in one look', () => {
    for (const beat of TALK) {
      for (const lang of LANGS) {
        expect(beat.say[lang].trim()).not.toBe('');
        expect(beat.say[lang].length).toBeLessThanOrEqual(215);
      }
    }
  });

  it('is red only while they talk about fear, and all red on the line that counts it', () => {
    for (const beat of TALK) {
      const aboutFear = beat.sky === 'fear' || beat.sky === 'few';
      expect(beat.fear > 0).toBe(aboutFear);
      expect(beat.fear === 1).toBe(beat.sky === 'few');
    }
  });

  it('shows the face before anybody offers it a mate', () => {
    const face = TALK.findIndex((beat) => beat.sky === 'face');
    const offer = TALK.findIndex((beat) => beat.gesture === 'offer');
    const sip = TALK.findIndex((beat) => beat.sky === 'bitter');
    expect(face).toBeGreaterThan(0);
    expect(offer).toBeGreaterThan(face);
    expect(sip).toBeGreaterThan(offer);
  });

  it("writes the lights in the page's language: nothing in one is a leftover of the other", () => {
    expect(WRITTEN.en).toHaveLength(WRITTEN.es.length);
    const shared = WRITTEN.en.filter((words) => WRITTEN.es.includes(words));
    expect(shared).toEqual(['E = mc²', 'ありがとう', 'git commit -m "fix"']);
  });
});

describe('the pictures', () => {
  it('has something for the stars to draw on every line of his, but the one that is about a star', () => {
    const bare = TALK.filter((beat) => beat.who === 'him' && beat.phrases === null).map((beat) => beat.sky);
    expect(bare).toEqual(['mine', 'smile', 'name']);
  });
});

describe('the voices (if this fails, the line needs a new recording: Damián records it)', () => {
  type Clips = Readonly<Record<string, { readonly file: string; readonly ms: number; readonly phrases?: readonly number[] }>>;
  const clipsOf: Readonly<Record<(typeof LANGS)[number], Clips>> = voices;

  it.each(LANGS)('has every line recorded exactly as it is printed (%s)', (lang) => {
    const lines = TALK.map(({ say }) => say[lang]);
    expect(lines.filter((line) => clipsOf[lang][line] === undefined)).toEqual([]);
    // A line said twice has one recording.
    expect(Object.keys(clipsOf[lang])).toHaveLength(new Set(lines).size);
  });

  it('points at files that are there, and leaves none over', () => {
    const recorded = readdirSync(new URL('../../public/voices/', import.meta.url));
    const played = LANGS.flatMap((lang) => Object.values(clipsOf[lang]).map(({ file }) => file));
    // One clip may serve both languages.
    expect([...recorded].sort()).toEqual([...new Set(played)].sort());
  });

  it.each(LANGS)('knows when every phrase of a line told in pictures begins (%s)', (lang) => {
    for (const beat of TALK) {
      if (beat.phrases === null || beat.phrases.length < 2) continue;
      const clip = clipsOf[lang][beat.say[lang]];
      const starts = clip?.phrases ?? [];
      expect(starts, beat.say[lang]).toHaveLength(beat.phrases.length);
      expect([...starts].sort((a, b) => a - b)).toEqual(starts);
      expect(starts.at(-1) ?? Infinity).toBeLessThan(clip?.ms ?? 0);
    }
  });
});
