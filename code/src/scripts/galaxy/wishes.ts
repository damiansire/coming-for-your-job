// What a visitor leaves on the last screen. It is kept in their own browser and sent nowhere: posting it on GitHub, under
// their own name, is a step they take themselves.

/** Room for a wish, and still short enough to be read next to a star. */
export const WISH_LENGTH = 120;
/** GitHub Pages serves every repo of the account from one origin, so the name says whose these are. */
const SHELF = 'coming-for-your-job/wishes';
/** The field of the issue form that takes it. The forms are in .github/. */
export const POSTING_FIELD = 'ganas';

export type Shelf = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** Null where the browser lets pages keep nothing: some of them throw as soon as it is asked for. */
export function browserShelf(): Shelf | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export const tidy = (text: string): string => Array.from(text.replace(/\s+/g, ' ').trim()).slice(0, WISH_LENGTH).join('');

/** As much of it as fits in this many letters, ending in a whole word if there is one near the end. */
export function shorten(text: string, most: number): string {
  const letters = Array.from(text);
  if (letters.length <= most) return text;
  const wordEnds = letters.slice(0, most).map((letter) => /[\s,;:.]/.test(letter)).lastIndexOf(true);
  const end = wordEnds > most * 0.55 ? wordEnds : most - 1;
  return `${letters.slice(0, end).join('').replace(/[\s,;:.]+$/, '')}…`;
}

/** The oldest first. Whatever cannot be read as wishes counts as none: it is no reason to lose the last screen. */
export function readWishes(shelf: Shelf | null): readonly string[] {
  try {
    const kept: unknown = JSON.parse(shelf?.getItem(SHELF) ?? '[]');
    if (!Array.isArray(kept)) return [];
    return kept.filter((wish: unknown) => typeof wish === 'string').map(tidy).filter((wish) => wish !== '');
  } catch {
    return [];
  }
}

/** Says whether the browser really kept them, so the page never says it did when it did not. */
export function keepWishes(shelf: Shelf | null, wishes: readonly string[]): boolean {
  if (shelf === null) return false;
  try {
    if (wishes.length === 0) shelf.removeItem(SHELF);
    else shelf.setItem(SHELF, JSON.stringify(wishes));
    return true;
  } catch {
    return false;
  }
}

/** The form to post it, with what they wrote already in it. Nothing leaves the page until they open it. */
export function postingOf(form: string, wish: string): string {
  const address = new URL(form);
  address.searchParams.set(POSTING_FIELD, wish);
  return address.href;
}
