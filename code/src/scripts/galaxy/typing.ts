// How fast a line writes itself. The voice sets the pace: the letters share its time, and a stop takes longer than a
// letter, the way it does when somebody speaks.

const WEIGHT = { letter: 1, space: 0.5, comma: 6, stop: 10 } as const;
/** However slow the voice, a line that crawls reads as a page that hangs. */
const SLOWEST_LETTER_MS = 85;
/** With no voice to follow: a letter, and the share of stops and commas that comes with it. */
const SILENT_LETTER_MS = 36 * 1.6;
/** How long a line takes that nobody has said out loud. */
export const silentMs = (text: string): number => text.length * SILENT_LETTER_MS;

function weigh(character: string, isLast: boolean): number {
  if (character === ' ') return WEIGHT.space;
  // The last stop has nothing after it to hold back.
  if (isLast) return WEIGHT.letter;
  if (character === ',') return WEIGHT.comma;
  return '.?!'.includes(character) ? WEIGHT.stop : WEIGHT.letter;
}

/** When each character of a line is written, in ms. All of them fit in the time given, spaces included. */
export function letterTimes(text: string, ms: number): readonly number[] {
  const characters = Array.from(text);
  const weights = characters.map((character, index) => weigh(character, index === characters.length - 1));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  const each = Math.min(SLOWEST_LETTER_MS, ms / Math.max(1, total));
  let clock = 0;
  // A character shows first and takes its time after, so a comma is read and then waited on.
  return weights.map((weight) => {
    const at = clock;
    clock += weight * each;
    return at;
  });
}

export interface Pace {
  /** When each phrase begins once there is time to look at its picture, in ms. */
  readonly starts: readonly number[];
  /** How long each phrase takes to say. The rest of its turn is for looking. */
  readonly spoken: readonly number[];
  readonly ms: number;
}

/**
 * Spreads the phrases of a recording out, so each has at least this long before the next one. The recording keeps its own
 * speed: only the silences between phrases grow.
 */
export function spread(starts: readonly number[], ms: number, atLeast: readonly number[]): Pace {
  const spoken = starts.map((start, index) => (starts[index + 1] ?? ms) - start);
  let clock = 0;
  const later = spoken.map((length, index) => {
    const start = clock;
    const isLast = index === spoken.length - 1;
    clock += isLast ? length : Math.max(length, atLeast[index] ?? 0);
    return start;
  });
  return { starts: later, spoken, ms: clock };
}
