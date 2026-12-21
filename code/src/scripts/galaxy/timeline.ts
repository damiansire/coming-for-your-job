// How much of the talk has gone by, for the thin line along the top: whoever is in a hurry sees how much is left.
// Measured in voice, not in lines: a one-word answer is a sliver and the story of what he wants is a long stretch.
// No minutes are written, because the pictures and the pauses between lines make any clock a guess.

import { TALK, type Lang } from '../../content/galaxy-talk';
import { clipOf } from './voice';

/** A line with no recording counts as this long, so the line still moves on it. */
const UNVOICED_MS = 3000;

/** The part of the talk one line covers, from 0 to 1, and how long its voice takes to cover it. */
export interface Stretch {
  readonly from: number;
  readonly to: number;
  readonly ms: number;
}

const lengthsIn = (lang: Lang): readonly number[] => TALK.map((beat) => clipOf(lang, beat.say[lang])?.ms ?? UNVOICED_MS);

/** Where the line stands while this line is said. Before the first line nothing has gone by, after the last, all. */
export function stretchOf(index: number, lang: Lang): Stretch {
  const lengths = lengthsIn(lang);
  const whole = lengths.reduce((sum, ms) => sum + ms, 0);
  if (index < 0) return { from: 0, to: 0, ms: 0 };
  if (index >= lengths.length) return { from: 1, to: 1, ms: 0 };
  const before = lengths.slice(0, index).reduce((sum, ms) => sum + ms, 0);
  const ms = lengths[index] ?? 0;
  return { from: before / whole, to: (before + ms) / whole, ms };
}
