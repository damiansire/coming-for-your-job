import { expect, it } from 'vitest';
import { COMING_FOR_YOUR_JOB } from './addresses';
import { LANGS, TALK } from './galaxy-talk';

// The title promises a line of the talk. If that line changes, whoever comes in for it no longer finds it.
it.each(LANGS)('ends its title in %s with what the galaxy answers', (lang) => {
  const asked = TALK.findIndex(({ say }) => say.en === 'Are you coming for my job?');
  const answer = TALK[asked + 1];
  expect(answer?.who).toBe('galaxy');
  expect(COMING_FOR_YOUR_JOB.title[lang].endsWith(` ${answer?.say[lang]}`)).toBe(true);
});
