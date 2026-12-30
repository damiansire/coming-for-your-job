// When the talk may leave a line. Left alone it rests after each one. Whoever presses "Next" skips that rest, never the
// line: what is being said and drawn is always heard and seen to its end.

/** Even in a hurry. Without it the last full stop would come and go in the same frame. */
export const BREATH_MS = 250;

export interface Turn {
  /** A new line starts, and nobody has asked for the next one yet. */
  begin(): void;
  /** The line has been said and written. It rests this long, unless somebody is in a hurry. */
  finish(restMs: number): void;
  /** It was given up for silent, and its voice has just come after all. */
  resume(): void;
  /** Somebody wants the next line. */
  hurry(): void;
  /** And then they stopped the talk to think: this line gets its rest back. */
  unhurry(): void;
}

/**
 * leaveIn goes on to the next line after that long, in place of whatever it was waiting for. formingMs is how long the
 * stars still need to finish what they are drawing.
 */
export function createTurn(leaveIn: (ms: number) => void, formingMs: () => number): Turn {
  let isOver = false;
  let isHurried = false;
  return {
    begin() {
      isOver = false;
      isHurried = false;
    },
    finish(restMs) {
      isOver = true;
      leaveIn(isHurried ? Math.max(BREATH_MS, formingMs()) : restMs);
    },
    resume() {
      isOver = false;
    },
    hurry() {
      isHurried = true;
      if (isOver) leaveIn(formingMs());
    },
    unhurry() {
      isHurried = false;
    }
  };
}
