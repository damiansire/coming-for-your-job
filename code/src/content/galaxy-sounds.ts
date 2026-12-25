// What is heard besides the voices: recordings of real things, each at the moment it happens. Where they come from is in
// public/sounds/NOTICE.txt. They are evened out as far as their peaks let them: what crackles stays softer, and its level makes up for it.

export interface Recorded {
  /** How many recordings of it there are, so what happens twice does not sound twice the same. */
  readonly takes: number;
  /** At 1, about half as loud as somebody talking. */
  readonly level: number;
  /** It is a note, so it is never slowed down or sped up a little like the rest. */
  readonly isTuned?: true;
}

export const SOUNDS = {
  /** A rain stick: her stars changing places. */
  stars: { takes: 5, level: 0.42 },
  /** A finger on the glass of a phone, and what it sends. The first of the four is the shortest. */
  tap: { takes: 3, level: 1.4 },
  whoosh: { takes: 4, level: 0.5 },
  buzz: { takes: 1, level: 0.5 },
  /** A music box, from the lowest note to the highest. Any of them goes with any other. */
  note: { takes: 11, level: 0.5, isTuned: true },
  /** A good idea, and the light that is his. */
  idea: { takes: 1, level: 0.5, isTuned: true },
  /** A singing bowl. */
  bowl: { takes: 1, level: 0.55, isTuned: true },
  /** Cloth: pulled, and rubbed. */
  tug: { takes: 3, level: 0.8 },
  rub: { takes: 2, level: 0.5 },
  /** Somebody who types fast. */
  keys: { takes: 2, level: 0.8 },
  roll: { takes: 2, level: 0.6 },
  /** Two halves that shut, and a laptop. */
  snap: { takes: 1, level: 1 },
  lid: { takes: 1, level: 1.3 },
  /** The last one is many pages at once. */
  page: { takes: 4, level: 0.7 },
  /** A knuckle on a window. */
  pane: { takes: 1, level: 0.7 },
  gust: { takes: 3, level: 0.5 },
  /** People who do not agree, until somebody covers his ears. */
  crowd: { takes: 1, level: 0.45 },
  step: { takes: 4, level: 0.7 },
  shoe: { takes: 3, level: 0.6 },
  /** A lamp: off for good, and only for a moment. */
  lamp: { takes: 2, level: 1.3 },
  stamp: { takes: 1, level: 1 },
  /** The chains of a pair of scales. */
  scale: { takes: 3, level: 0.5 },
  wave: { takes: 1, level: 0.5 },
  splash: { takes: 1, level: 0.6 },
  /** Hot water, soup and a spoon. */
  pour: { takes: 1, level: 0.7 },
  soup: { takes: 1, level: 0.5 },
  spoon: { takes: 3, level: 0.5 },
  heart: { takes: 1, level: 0.9 },
  /** A small child who laughs. */
  laugh: { takes: 1, level: 0.4 },
  /** Wood on wood: a big one, and two that are not. */
  block: { takes: 3, level: 0.8 },
  land: { takes: 1, level: 0.8 },
  ball: { takes: 3, level: 1 },
  /** One of those that go very fast. */
  clock: { takes: 1, level: 0.6 },
  wipe: { takes: 1, level: 0.4 },
  /** A signature, one stroke, and somebody who draws, twice. */
  pencil: { takes: 4, level: 0.5 },
  coin: { takes: 1, level: 0.5 },
  /** Fingers of somebody who is waiting. */
  fingers: { takes: 3, level: 0.6 },
  match: { takes: 1, level: 0.5 },
  fire: { takes: 1, level: 1.2 },
  pop: { takes: 1, level: 0.6 },
  /** A chair that has been sat on for years. */
  creak: { takes: 5, level: 0.7 },
  press: { takes: 1, level: 1.4 },
  /** A cup that somebody puts down, or takes. */
  cup: { takes: 2, level: 0.6 },
  sip: { takes: 1, level: 0.7 },
  /** It goes round without a seam. */
  wind: { takes: 1, level: 0.5 }
} as const satisfies Readonly<Record<string, Recorded>>;

export type Sound = keyof typeof SOUNDS;
export const recordedAs = (sound: Sound): Recorded => SOUNDS[sound];
/** The file of one of its recordings, in public/sounds/. */
export const soundFile = (sound: Sound, take: number): string => `${sound}-${take}.mp3`;
