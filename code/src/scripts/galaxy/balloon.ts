// The balloon of what he says. A line told in pictures starts in one as big as its first phrase, and it grows with each of the
// others: one that opens whole says how much is still to come, and nobody listens to a word on its own inside of it. Its lines
// break where they will in the end, so nothing that has been read moves to another one.

import { gsap } from '../core/motion';
import type { Box } from './sky';

const GROWS = { seconds: 0.32, ease: 'power2.out' } as const;

interface Size {
  readonly width: number;
  readonly height: number;
}

export interface Balloon {
  /** Closes it around its words. Balanced text leaves its box as wide as it was before balancing. */
  hug(): void;
  /** It comes only with the first of these phrases, each with this many letters. */
  begin(letters: readonly number[]): void;
  /** Makes room for the phrase with this number. */
  grow(phrase: number, done: () => void): void;
  /** All of it, from now on. */
  open(): void;
  /** Where it is in the page when all of it is there: whatever makes room for it does it once. */
  whole(): Box;
}

/** The line has its words inside of one element of its own, that keeps their width while the balloon is smaller. */
export function createBalloon(line: HTMLElement): Balloon {
  let steps: readonly Size[] = [];
  let phrases: readonly number[] = [];
  let now = 0;

  const paper = (): HTMLElement => {
    const { firstElementChild: child } = line;
    return child instanceof HTMLElement ? child : line;
  };
  const free = (): void => {
    gsap.killTweensOf(line, 'width,height');
    line.style.width = line.style.height = '';
    paper().style.width = '';
  };
  /** What goes around the words, on both sides and over and under them. */
  const around = (): Size => {
    const style = getComputedStyle(line);
    const sum = (...values: readonly string[]): number => values.reduce((all, value) => all + parseFloat(value), 0);
    return {
      width: sum(style.paddingLeft, style.paddingRight, style.borderLeftWidth, style.borderRightWidth),
      height: sum(style.paddingTop, style.paddingBottom, style.borderTopWidth, style.borderBottomWidth)
    };
  };
  /** On a phone the balloon goes to the edge and its tail stays over him: it is never so narrow that the tail is left outside. */
  const least = (): number => {
    const { right, width } = getComputedStyle(line, '::after');
    return parseFloat(right) + parseFloat(width) + parseFloat(getComputedStyle(line).borderBottomLeftRadius);
  };
  /** It may be on its way in, which scales it. */
  const scale = (): number => line.getBoundingClientRect().width / line.offsetWidth || 1;

  const hug = (): void => {
    free();
    const range = document.createRange();
    range.selectNodeContents(paper());
    line.style.width = `${Math.ceil(range.getBoundingClientRect().width / scale() + around().width) + 1}px`;
    if (phrases.length === 0) return;
    // Another screen, or another size of the same: it is measured again, and stays at the phrase it was.
    measure();
    put(steps[now]);
  };

  const measure = (): void => {
    const edge = around();
    const size = scale();
    const narrowest = least();
    const from = paper().getBoundingClientRect();
    const whole: Size = { width: line.offsetWidth, height: line.offsetHeight };
    const words = Array.from(line.querySelectorAll('.word'), (word) => ({ letters: word.childElementCount, box: word.getBoundingClientRect() }));
    paper().style.width = `${whole.width - edge.width}px`;
    let until = 0;
    steps = phrases.map((letters, phrase) => {
      until += letters;
      if (phrase === phrases.length - 1) return whole;
      let counted = 0;
      const said = words.filter((word) => (counted += word.letters) <= until);
      const right = Math.max(0, ...said.map(({ box }) => box.right - from.left)) / size;
      const bottom = Math.max(0, ...said.map(({ box }) => box.bottom - from.top)) / size;
      return { width: Math.min(whole.width, Math.max(narrowest, Math.ceil(right + edge.width) + 1)), height: Math.min(whole.height, Math.ceil(bottom + edge.height)) };
    });
  };
  const put = (size: Size | undefined): void => {
    if (size === undefined) return;
    line.style.width = `${size.width}px`;
    line.style.height = `${size.height}px`;
  };

  return {
    hug,
    begin(letters) {
      phrases = letters;
      now = 0;
      hug();
    },
    grow(phrase, done) {
      const size = steps[phrase];
      if (size === undefined) return;
      now = phrase;
      gsap.to(line, { ...size, duration: GROWS.seconds, ease: GROWS.ease, overwrite: 'auto', onComplete: done });
    },
    open() {
      phrases = steps = [];
      now = 0;
    },
    whole() {
      const { width, height } = steps.at(-1) ?? { width: line.offsetWidth, height: line.offsetHeight };
      // It is held by its tail, down on its right.
      return { left: line.offsetLeft + line.offsetWidth - width, top: line.offsetTop + line.offsetHeight - height, width, height };
    }
  };
}
