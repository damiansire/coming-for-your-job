// What a picture sounds like: each thing at the second it happens, on the same clock that moves it.

import type { Sound } from '../../../content/galaxy-sounds';

export interface Heard {
  readonly sound: Sound;
  /** Which of its recordings. If nobody says, any but the last one that was heard. */
  readonly take?: number;
  /** Next to how loud it usually is. */
  readonly level?: number;
  /** Over 1 it is faster and higher, under 1 slower and lower. */
  readonly rate?: number;
}
export interface Cue extends Heard {
  readonly at: number;
}
type How = Omit<Heard, 'sound'>;

export const cue = (at: number, sound: Sound, how: How = {}): Cue => ({ at, sound, ...how });
/** The same thing every time it happens. */
export const cues = (seconds: readonly number[], sound: Sound, how: How = {}): readonly Cue[] => seconds.map((at) => cue(at, sound, how));
/** Every so many seconds, from the first to no later than the last. */
export const every = (apart: number, first: number, last: number): readonly number[] => Array.from({ length: Math.max(0, Math.floor((last - first) / apart + 1e-6) + 1) }, (_, index) => first + index * apart);
/** What happens between one frame and the next. Each thing falls in only one of them. */
export const between = (heard: readonly Cue[], from: number, to: number): readonly Cue[] => heard.filter(({ at }) => at >= from && at < to);
