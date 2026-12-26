// Whoever is touching "Next" when the talk ends goes on touching, and what they touch now is a link. Until they stop for a
// moment it is still the same finger, and it is not choosing a way out.

/** A pause longer than this, and the next touch is on purpose. */
export const SAME_FINGER_MS = 900;

export interface SameFinger {
  /** It has just asked for the next line, or the last screen has just come up under it. */
  startsAt(now: number): void;
  /** Whether a touch on the last screen is still that finger. If it is, the wait starts over. */
  isStill(now: number): boolean;
}

export function createSameFinger(): SameFinger {
  let lastAt = -Infinity;
  return {
    startsAt(now) {
      lastAt = now;
    },
    isStill(now) {
      if (now - lastAt >= SAME_FINGER_MS) return false;
      lastAt = Math.max(lastAt, now);
      return true;
    }
  };
}
