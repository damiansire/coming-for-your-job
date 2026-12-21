// How much patience he has left. A pure value that decays with time, read on demand, so there is no
// counter ticking in the background and it works the same with motion off.

export const HEAT_PER_POKE = 1;
export const COOL_PER_SECOND = 0.45;
export const FROWN_AT = 4;
export const TURN_AWAY_AT = 8;
// Below where he turned away, so one more poke cannot flip him back and forth every frame.
export const TURN_BACK_AT = 5;
// A cap, so hammering him cannot buy a wait of minutes before he faces the page again.
export const MAX_HEAT = 9;

export type Mood = 'calm' | 'frown' | 'turned';

export interface Heat {
  poke(nowMs: number): number;
  level(nowMs: number): number;
  mood(nowMs: number): Mood;
  /** Seconds from now until mood() can next change on its own. Null when he is already calm. */
  secondsToNextMood(nowMs: number): number | null;
  reset(): void;
}

export function createHeat(): Heat {
  let value = 0;
  let stamp = 0;
  let turned = false;

  const level = (nowMs: number): number => Math.max(0, value - ((nowMs - stamp) / 1000) * COOL_PER_SECOND);

  const mood = (nowMs: number): Mood => {
    const now = level(nowMs);
    if (turned && now <= TURN_BACK_AT) turned = false;
    if (!turned && now >= TURN_AWAY_AT) turned = true;
    if (turned) return 'turned';
    return now >= FROWN_AT ? 'frown' : 'calm';
  };

  return {
    poke(nowMs) {
      value = Math.min(MAX_HEAT, level(nowMs) + HEAT_PER_POKE);
      stamp = nowMs;
      mood(nowMs);
      return value;
    },
    level,
    mood,
    secondsToNextMood(nowMs) {
      const current = mood(nowMs);
      const now = level(nowMs);
      if (current === 'calm') return null;
      const threshold = current === 'turned' ? TURN_BACK_AT : FROWN_AT;
      // A hair past the threshold, so the re-check lands on the far side of it.
      return (now - threshold) / COOL_PER_SECOND + 0.01;
    },
    reset() {
      value = 0;
      stamp = 0;
      turned = false;
    }
  };
}
