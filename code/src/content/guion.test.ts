import { describe, expect, it } from 'vitest';
import { LANGS, TALK } from './galaxy-talk';
import { guion } from './guion';

describe('the script at the root (if this fails, run npm run guion)', () => {
  it.each(LANGS)('says every line of the talk, in order (%s)', (lang) => {
    const rows = guion(lang)
      .split('\n')
      .filter((line) => /^\| \d+ \|/.test(line));
    // The first one is what there is on the screen before anybody says anything.
    expect(rows).toHaveLength(TALK.length + 1);
    rows.slice(1).forEach((line, index) => expect(line.endsWith(`| ${TALK[index]?.say[lang] ?? ''} |`)).toBe(true));
  });

  it.each(LANGS)('is the file in the repository (%s)', async (lang) => {
    await expect(guion(lang)).toMatchFileSnapshot(`../../../guion.${lang}.md`);
  });
});
