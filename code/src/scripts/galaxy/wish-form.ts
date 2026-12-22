// The line on the last screen where a visitor writes. It keeps what they leave and says, without rounding it up, where it
// was kept. Each wish is handed over as a star. Where that star goes is not its business.

import { byId, find } from '../core/dom';
import { COPY, type Lang, type WishCopy } from '../../content/galaxy-talk';
import { LINKS } from '../../content/strings';
import { browserShelf, keepWishes, postingOf, readWishes, tidy } from './wishes';

export interface WishForm {
  /** What this visitor has left, the oldest first. */
  wishes(): readonly string[];
  paint(lang: Lang): void;
  /** The last screen is up. Whoever left something before is told that it is still there. */
  greet(isNew: boolean): void;
  /** Somebody started typing without touching the line first. */
  focus(): void;
}

interface Host {
  /** The star leaves this point of the window, wherever the page has it by then. Landed is for when it is in its place. */
  readonly leave: (wish: string, from: () => DOMPoint, landed: () => void) => void;
  /** What there is to show in the sky is not the same any more. */
  readonly changed: () => void;
}

type Note = keyof Pick<WishCopy, 'empty' | 'kept' | 'unkept' | 'back' | 'removed'>;

/** The star is fully lit from this many letters on. */
const FULLY_LIT = 24;

export function createWishForm(host: Host): WishForm {
  const form = byId('wish', HTMLFormElement);
  const line = byId('wish-text', HTMLInputElement);
  const send = byId('wish-send', HTMLButtonElement);
  const star = find(send, 'svg', SVGSVGElement);
  const answer = byId('wish-note', HTMLElement);
  const next = byId('wish-next', HTMLElement);
  const publish = byId('wish-publish', HTMLAnchorElement);
  const remove = byId('wish-remove', HTMLButtonElement);

  const shelf = browserShelf();
  let wishes = readWishes(shelf);
  let isKept = true;
  let lang: Lang = 'en';
  let note: Note | null = null;

  /** What there is to say while nothing new has happened. */
  const standing = (): Note | null => (wishes.length === 0 ? null : isKept ? 'back' : 'unkept');

  const paint = (): void => {
    const copy = COPY[lang].wish;
    byId('wish-label', HTMLElement).textContent = copy.label;
    line.placeholder = copy.placeholder;
    send.setAttribute('aria-label', copy.send);
    find(publish, 'span', HTMLElement).textContent = copy.publish;
    remove.textContent = copy.remove;
    // Set only when it changes, or a screen reader would hear it again.
    const said = note === null ? '' : copy[note];
    if (answer.textContent !== said) answer.textContent = said;
    const last = wishes.at(-1);
    // Not while one is on its way: nothing is said then, and it comes back once it lands.
    next.toggleAttribute('data-on', last !== undefined && note !== null);
    if (last !== undefined) publish.href = postingOf(LINKS.posterity[lang], last);
  };

  const say = (what: Note | null): void => {
    note = what;
    paint();
  };

  /** What is written is what lights the star. */
  const light = (): void => star.style.setProperty('--lit', String(Math.min(1, tidy(line.value).length / FULLY_LIT)));

  /** The middle of the star that sends it. */
  const whereItIs = (): DOMPoint => {
    const { left, top, width, height } = star.getBoundingClientRect();
    return new DOMPoint(left + width / 2, top + height / 2);
  };

  const leave = (): void => {
    const wish = tidy(line.value);
    if (wish === '') {
      say('empty');
      line.focus();
      return;
    }
    wishes = [...wishes, wish];
    isKept = keepWishes(shelf, wishes);
    line.value = '';
    light();
    // On a phone the keyboard would be covering the sky just when there is something to see in it.
    if (matchMedia('(pointer: coarse)').matches) line.blur();
    delete form.dataset['sent'];
    // Read so that sending twice in a row starts the animation again.
    void form.offsetWidth;
    form.dataset['sent'] = '';
    say(null);
    host.leave(wish, whereItIs, () => say(isKept ? 'kept' : 'unkept'));
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    leave();
  });
  line.addEventListener('input', () => {
    light();
    if (note === 'empty') say(standing());
  });
  star.addEventListener('animationend', () => delete form.dataset['sent']);
  remove.addEventListener('click', () => {
    wishes = [];
    isKept = keepWishes(shelf, wishes);
    say('removed');
    host.changed();
    line.focus();
  });

  return {
    wishes: () => wishes,
    paint(next) {
      lang = next;
      paint();
    },
    greet(isNew) {
      if (isNew || note === null) say(standing());
    },
    focus: () => line.focus()
  };
}
