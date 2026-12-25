// What is heard where there is no picture: her stars changing places, the wind on the way to somewhere, the lights that say
// something and the last screen. What happens in a picture is written in the picture (theatre/).

import type { Beat } from '../../content/galaxy-talk';
import type { Point } from './shapes';
import { cue, cues, type Cue, type Heard } from './theatre/heard';

/** Her stars make something, and go back to being her. */
export const FORMS: Heard = { sound: 'stars' };
export const MELTS: Heard = { sound: 'stars', level: 0.6, rate: 0.86 };
export const GUST: Heard = { sound: 'gust' };
/** The storm goes on behind the words. */
export const BREEZE: Heard = { sound: 'gust', level: 0.55, rate: 0.84 };
export const HOP: Heard = { sound: 'whoosh', take: 2, level: 0.6 };
/** He comes apart into dots. */
export const UNDRAWN: Heard = { sound: 'stars', rate: 1.12 };
export const SIP: Heard = { sound: 'sip' };
/** "That one rings a bell." And it does. */
export const HIS_STAR: Heard = { sound: 'idea' };

/** One for each light that says something, in the order they are lit. It goes up and down like somebody who is looking around. */
const TUNE = [2, 4, 3, 5, 7, 6, 8, 5, 9, 10] as const;
export const lit = (seconds: readonly number[]): readonly Cue[] => seconds.map((at, index) => cue(at, 'note', { take: TUNE[index % TUNE.length] ?? 0, level: 0.8 }));

/** The last screen comes up from the dark: his name first, and then a light for each thing he would keep doing. */
export const RISES: readonly Cue[] = [
  cue(0.3, 'note', { take: 0 }),
  cue(0.62, 'note', { take: 2 }),
  cue(0.9, 'note', { take: 3 }),
  cue(1.16, 'note', { take: 5 }),
  cue(1.5, 'note', { take: 7 }),
  cue(2, 'note', { take: 8 }),
  cue(2.5, 'note', { take: 10 })
];

/** What a visitor writes leaves as a star, and finds its place. */
export const LEAVES: Heard = { sound: 'whoosh', take: 3 };
export const SETTLES: readonly Cue[] = [...cues([0], 'note', { take: 5 }), ...cues([0.09], 'note', { take: 8 }), ...cues([0.18], 'note', { take: 10 })];

/** The fastest she ever goes, in heights of the screen per second, and how much of her turning is worth that. */
const FASTEST = { wind: 1.9, whirling: 60 } as const;
/** The air of a place is not heard, only going from one to another. */
const CALM = 0.26;
/** How strong the wind sounds, from 0 to 1. Twice as fast is not twice as loud. */
export function windForce({ x, y }: Point, whirling: number): number {
  const speed = Math.max(Math.hypot(x, y) / FASTEST.wind, Math.abs(whirling) / FASTEST.whirling);
  return Math.min(1, Math.max(0, (Math.sqrt(speed) - CALM) / (1 - CALM)));
}

/** What may be heard in a line besides its voice and its pictures, to have it by then. */
export function heardAround({ gesture, place, sky }: Beat): readonly Heard[] {
  return [
    ...(place === 'storm' ? [GUST] : []),
    ...(gesture === 'hop' ? [HOP] : []),
    ...(sky === 'bitter' ? [SIP] : []),
    ...(sky === 'mine' ? [HIS_STAR] : []),
    ...(sky === 'words' ? lit(TUNE) : []),
    ...(sky === 'name' ? [...RISES, LEAVES, ...SETTLES] : [])
  ];
}
/** What is heard in any of them. */
export const ALWAYS: readonly Heard[] = [FORMS, { sound: 'wind', take: 0 }];
