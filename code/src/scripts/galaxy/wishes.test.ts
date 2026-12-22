import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LINKS } from '../../content/strings';
import { keepWishes, POSTING_FIELD, postingOf, readWishes, shorten, tidy, WISH_LENGTH, type Shelf } from './wishes';

function shelfWith(content: string | null = null): Shelf & { readonly now: () => string | null } {
  let kept = content;
  return {
    getItem: () => kept,
    setItem: (_name, value) => {
      kept = value;
    },
    removeItem: () => {
      kept = null;
    },
    now: () => kept
  };
}

const refusing: Shelf = {
  getItem: () => {
    throw new Error('denied');
  },
  setItem: () => {
    throw new Error('full');
  },
  removeItem: () => {
    throw new Error('denied');
  }
};

describe('what the visitor leaves', () => {
  it('comes back as it was written, the oldest first', () => {
    const shelf = shelfWith();
    expect(keepWishes(shelf, ['aprender a tocar la guitarra', 'お店を開く'])).toBe(true);
    expect(readWishes(shelf)).toEqual(['aprender a tocar la guitarra', 'お店を開く']);
  });

  it('leaves nothing behind once it is deleted', () => {
    const shelf = shelfWith('["one"]');
    expect(keepWishes(shelf, [])).toBe(true);
    expect(shelf.now()).toBeNull();
  });

  it('is never said to be kept when the browser refused', () => {
    expect(keepWishes(null, ['one'])).toBe(false);
    expect(keepWishes(refusing, ['one'])).toBe(false);
  });

  it('counts as none when what is there is not wishes', () => {
    for (const content of ['', '{', 'null', '{"a":1}', '[1, null, {}, "  "]']) expect(readWishes(shelfWith(content))).toEqual([]);
    expect(readWishes(null)).toEqual([]);
    expect(readWishes(refusing)).toEqual([]);
  });

  it('loses its loose spaces and what does not fit, without cutting a letter in two', () => {
    expect(tidy('  una   casa \n en el mar ')).toBe('una casa en el mar');
    expect(tidy('   ')).toBe('');
    expect(Array.from(tidy('🌟'.repeat(WISH_LENGTH + 5)))).toHaveLength(WISH_LENGTH);
  });

  it('is cut at a word next to its star, and only where it does not fit', () => {
    const wish = 'una app para que mi vieja, que tiene 80, no me llame';
    expect(shorten(wish, 60)).toBe(wish);
    expect(shorten(wish, 26)).toBe('una app para que mi vieja…');
    expect(shorten(wish, 24)).toBe('una app para que mi…');
    expect(shorten('🌟'.repeat(20), 10)).toBe(`${'🌟'.repeat(9)}…`);
    for (let most = 4; most < 60; most += 1) expect(Array.from(shorten(wish, most)).length).toBeLessThanOrEqual(Math.max(most, 1));
  });
});

describe('posting it', () => {
  it.each(Object.entries(LINKS.posterity))('opens a form that exists and has the field, in %s', (_lang, form) => {
    const address = new URL(postingOf(form, 'a & b = c? #1'));
    expect(address.origin).toBe('https://github.com');
    expect(address.searchParams.get(POSTING_FIELD)).toBe('a & b = c? #1');
    const file = new URL(`../../../../.github/ISSUE_TEMPLATE/${address.searchParams.get('template') ?? ''}`, import.meta.url);
    expect(existsSync(file)).toBe(true);
    expect(readFileSync(file, 'utf8')).toMatch(new RegExp(`^\\s+id: ${POSTING_FIELD}$`, 'm'));
  });
});
