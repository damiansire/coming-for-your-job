import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CHAPTERS, chapterOf, LANGS, SPOKEN, TALK, WRITTEN } from './galaxy-talk';
import voices from './galaxy-voices.json';

describe('the talk with the galaxy', () => {
  it('opens with him asking and closes asking whoever is looking', () => {
    expect(TALK[0]?.who).toBe('him');
    expect(TALK.at(-1)?.sky).toBe('question');
    expect(TALK.filter((beat) => beat.sky === 'question')).toHaveLength(1);
    // Only the stars ask it. It is still there for whoever has the talk read to them.
    expect(TALK.filter(({ isUnspoken }) => isUnspoken)).toEqual([TALK.at(-1)]);
    expect(SPOKEN.some(({ say }) => say.es === TALK.at(-1)?.say.es)).toBe(false);
  });

  it('says every line in both languages, short enough to read in one look', () => {
    for (const beat of TALK) {
      for (const lang of LANGS) {
        expect(beat.say[lang].trim()).not.toBe('');
        expect(beat.say[lang].length).toBeLessThanOrEqual(215);
      }
    }
  });

  it('is red only while they talk about fear, and never all of it', () => {
    for (const beat of TALK) {
      expect(beat.fear > 0).toBe(beat.sky === 'fear');
      expect(beat.fear).toBeLessThan(1);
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
  it('has something for the stars to draw on every line of his, but the short ones that only answer', () => {
    const bare = TALK.filter((beat) => beat.who === 'him' && beat.phrases === null).map((beat) => beat.say.es);
    expect(bare).toEqual(['Esa me suena.', 'No sabés.', 'No.', 'Esa parte no me la sacás.', 'No sé.', 'Te toca a vos.']);
  });
});

describe('the turn: he asks for things the way he used to be asked', () => {
  const lineOf = (picture: string): number => TALK.findIndex(({ phrases }) => phrases?.some((phrase) => phrase.picture === picture) ?? false);

  it('gives the one who does voices a line that nobody records', () => {
    const [line, ...others] = TALK.filter(({ who }) => who === 'actor');
    expect(others).toEqual([]);
    expect(line?.phrases).toHaveLength(1);
    expect(SPOKEN.some(({ say }) => say.es === line?.say.es)).toBe(false);
  });

  it('makes whoever is looking wait on one line, and the key says what he says next', () => {
    const waits = TALK.filter(({ waiting }) => waiting !== null);
    expect(waits).toHaveLength(1);
    const at = lineOf('waiting');
    expect(TALK[at]?.rest).toBeGreaterThanOrEqual(4000);
    expect(TALK[at]?.waiting?.ask).toEqual(TALK[at + 1]?.say);
    // The same picture goes on while he asks again.
    expect(TALK[at + 1]?.phrases?.[0]?.picture).toBe('waiting');
  });

  it('turns the armchair after the last word, with time to see who is in it', () => {
    const at = TALK.findIndex(({ phrases }) => phrases?.at(-1)?.picture === 'throned');
    expect(at).toBeGreaterThan(lineOf('waiting'));
    expect(TALK[at]?.rest).toBeGreaterThanOrEqual(3000);
  });
});

describe('the chapters', () => {
  it('begin where Damián said, each of them with somebody saying something new', () => {
    expect(CHAPTERS.map(({ title, from }) => [title.es, TALK[from]?.say.es.split(/(?<=[.?]) /)[0]])).toEqual([
      ['¿Qué parte?', '¿Estás despierta?'],
      ['¿Y vos por qué no dormís?', 'Afuera nadie se pone de acuerdo.'],
      ['La fácil', 'Pero nunca hice tanto.'],
      ['¿Cuánto falta?', 'Es que a mí animar no me emociona.'],
      ['¿Un mate?', 'Al lado mío se sentaba un compañero.']
    ]);
  });

  it('are called like something that is said in them, in both languages', () => {
    for (const lang of LANGS) {
      CHAPTERS.forEach(({ title, from }, chapter) => {
        const said = TALK.slice(from, CHAPTERS[chapter + 1]?.from).map(({ say }) => say[lang].toLowerCase());
        const name = title[lang].toLowerCase().replace(/^¿?(y |and )?/, '');
        expect(said.some((line) => line.includes(name)), title[lang]).toBe(true);
      });
    }
  });

  it('know which one a line is in', () => {
    expect([0, 20, 21, 25, 26, 46, 47, 70, 71, TALK.length - 1].map(chapterOf)).toEqual([0, 0, 1, 1, 2, 2, 3, 3, 4, 4]);
  });
});

describe('the silences', () => {
  it('gives whoever is listening the time to answer what she asks, before he does', () => {
    const answeredAtOnce = TALK.filter(({ who, say, air }) => who === 'galaxy' && say.es.endsWith('?') && air < 1000).map(({ say }) => say.es);
    expect(answeredAtOnce).toEqual([
      // He knows, or thinks he does. That is why the next time she asks him the same thing it hurts.
      '¿Y vos quién sos?',
      // These have an answer that he does not stop to think about.
      'Cuando sale mal, ¿de quién es?',
      '¿Y lo leíste?',
      '¿Y el que hace voces?',
      '¿Qué parte?',
      // The one she asks like a machine does. Nobody has to think about it.
      'Ya está la pelota. ¿Te ayudo con algo más?'
    ]);
  });

  it('is longest where he has nothing to say, and the key that goes on can always leave it', () => {
    const lineOf = (es: string, nth = 0): (typeof TALK)[number] | undefined => TALK.filter(({ say }) => say.es === es)[nth];
    const longest = TALK.reduce((most, beat) => (beat.air > most.air ? beat : most));
    expect(longest).toBe(lineOf('¿Y vos quién sos?', 1));
    expect(lineOf('¿Y vos quién sos?', 0)?.air).toBe(0);
    // Whoever is waiting for her does not get to skip it, and nothing else holds the key down that long.
    expect(TALK.filter(({ rest, waiting }) => rest > 3000 && waiting === null)).toEqual([]);
  });
});

describe('what stays up while somebody talks over it', () => {
  it('is always the last picture there was', () => {
    let last: string | null = null;
    for (const { over, phrases, say } of TALK) {
      if (over !== null) expect(over, say.es).toBe(last);
      else last = phrases?.reduce<string | null>((latest, { picture }) => picture ?? latest, null) ?? null;
    }
  });

  it('is never a line that brings pictures of its own, and she says nearly all of them', () => {
    const over = TALK.filter((beat) => beat.over !== null);
    expect(over).toHaveLength(14);
    expect(over.filter(({ phrases }) => phrases !== null)).toEqual([]);
    // The one the actor asks, and he answers.
    expect(over.filter(({ who }) => who === 'him').map(({ say }) => say.es)).toEqual(['No.']);
  });
});

describe('the voices (if this fails, the line needs a new recording: Damián records it)', () => {
  type Clips = Readonly<Record<string, { readonly file: string; readonly ms: number; readonly phrases?: readonly number[] }>>;
  const clipsOf: Readonly<Record<(typeof LANGS)[number], Readonly<Record<'him' | 'galaxy', Clips>>>> = voices;

  it.each(LANGS)('has every line recorded exactly as it is printed (%s)', (lang) => {
    expect(SPOKEN.filter(({ who, say }) => clipsOf[lang][who][say[lang]] === undefined).map(({ say }) => say[lang])).toEqual([]);
    // A line somebody says twice has one recording.
    const lines = new Set(SPOKEN.map(({ who, say }) => `${who}: ${say[lang]}`));
    expect(Object.values(clipsOf[lang]).flatMap((clips) => Object.keys(clips))).toHaveLength(lines.size);
  });

  it('points at files that are there, and leaves none over', () => {
    const recorded = readdirSync(new URL('../../public/voices/', import.meta.url));
    const played = LANGS.flatMap((lang) => Object.values(clipsOf[lang]).flatMap((clips) => Object.values(clips).map(({ file }) => file)));
    // One clip may serve both languages.
    expect([...recorded].sort()).toEqual([...new Set(played)].sort());
  });

  it.each(LANGS)('knows when every phrase of a line told in pictures begins (%s)', (lang) => {
    for (const beat of TALK) {
      if (beat.who === 'actor' || beat.isUnspoken || beat.phrases === null || beat.phrases.length < 2) continue;
      const clip = clipsOf[lang][beat.who][beat.say[lang]];
      const starts = clip?.phrases ?? [];
      expect(starts, beat.say[lang]).toHaveLength(beat.phrases.length);
      expect([...starts].sort((a, b) => a - b)).toEqual(starts);
      expect(starts.at(-1) ?? Infinity).toBeLessThan(clip?.ms ?? 0);
    }
  });
});
