// Where she takes him while they talk, as plain math. The talk goes from place to place (content/galaxy-talk.ts), in each of
// them she has him in a way of her own, and this says which, and how he gets from one to the next.
//
// Distances are in his heights, so the journey is the same on every screen. Everything about a leg comes out of how many
// seconds have gone by, so it can be hurried and run backwards.

import type { Kick } from '../cast/operator';
import type { TokenName } from '../core/tokens';
import type { Place } from '../../content/galaxy-talk';
import type { Point } from './shapes';

/** How she has him. */
export interface Stance {
  /** How far he is from where he stands on his planet, to the right and up. */
  readonly aside: number;
  readonly up: number;
  /** How much of the way to her heart he has gone, 0 to 1. */
  readonly into: number;
  /** How big he looks, as a share of how big he is on his planet. */
  readonly size: number;
  /** In degrees. */
  readonly lean: number;
  /** How far down and away his planet is, 0 to 1. At 1 it is out of sight. */
  readonly sunk: number;
  /** How much of her hand is under him, 0 to 1. */
  readonly held: number;
  /** How big it is, next to what it takes to hold him. */
  readonly hand: number;
  /** How much he rocks: around 1 with nothing solid under him. */
  readonly adrift: number;
}
type Channel = keyof Stance;
const CHANNELS: readonly Channel[] = ['aside', 'up', 'into', 'size', 'lean', 'sunk', 'held', 'hand', 'adrift'];

export interface Where {
  readonly stance: Stance;
  readonly sky: TokenName;
  /** How fast the far stars go by, in screen heights per second. They come down when he goes up. */
  readonly wind: Point;
}

const CALM: Point = { x: 0, y: 0 };
export const GROUND: Stance = { aside: 0, up: 0, into: 0, size: 1, lean: 0, sunk: 0, held: 0, hand: 1, adrift: 0 };
export const isOnTheGround = (stance: Stance): boolean => CHANNELS.every((channel) => stance[channel] === GROUND[channel]);

export const PLACES: Readonly<Record<Place, Where>> = {
  home: { stance: GROUND, sky: 'night', wind: CALM },
  aloft: { stance: { ...GROUND, up: 0.24, size: 0.94, sunk: 0.22, held: 1, adrift: 1 }, sky: 'blue', wind: { x: 0, y: 0.014 } },
  deep: { stance: { ...GROUND, up: 0.24, size: 0.88, sunk: 1, held: 1, adrift: 1.3 }, sky: 'deep', wind: { x: 0.012, y: 0.008 } },
  storm: { stance: { ...GROUND, aside: 0.06, up: 0.16, size: 0.9, lean: 4, sunk: 1, held: 0.8, adrift: 2.1 }, sky: 'storm', wind: { x: 0.12, y: 0.02 } },
  high: { stance: { ...GROUND, up: 0.3, sunk: 1, held: 1, adrift: 1.2 }, sky: 'high', wind: { x: 0, y: 0.055 } },
  dusk: { stance: { ...GROUND, up: 0.12, size: 0.92, sunk: 1, held: 0.92, adrift: 0.9 }, sky: 'dusk', wind: { x: 0, y: -0.012 } },
  office: { stance: { ...GROUND, up: 0.12, size: 0.92, sunk: 1, held: 0.92, adrift: 0.9 }, sky: 'office', wind: { x: 0, y: -0.012 } },
  back: { stance: GROUND, sky: 'evening', wind: CALM },
  late: { stance: GROUND, sky: 'night', wind: CALM }
};

type Span = readonly [from: number, until: number];

/** Something that comes and goes on the way: it grows until its peak, stays there if it says until when, and then it goes. */
interface Swing {
  readonly from: number;
  readonly peak: number;
  readonly stays?: number;
  readonly until: number;
}

export interface Blow {
  readonly at: number;
  readonly kick: Kick;
}

/** Where he looks from some moment on: her heart, what he has under his feet, whoever is watching, or a place of the screen, in shares of it. */
export interface Look {
  readonly at: number;
  readonly to: 'heart' | 'soles' | 'us' | Point;
}

/** The way to a place from the one before it. Every time is in seconds from the start. */
export interface Leg {
  readonly seconds: number;
  /** When each thing changes from one place to the other. What is not here takes the whole way. */
  readonly when: Partial<Readonly<Record<Channel, Span>>>;
  readonly swings: readonly (Swing & { readonly of: Channel; readonly by: number })[];
  /** The next sky: from where it spreads, in shares of the screen or from her heart, when, and the colour of its edge. */
  readonly sky: { readonly from: Point | 'heart'; readonly when: Span; readonly edge: TokenName | null } | null;
  /** The far stars at their fastest, in screen heights per second. */
  readonly gust: Swing & { readonly by: Point };
  /** How much faster than usual she turns, at her fastest. */
  readonly whirls: number;
  /** When some of the stars of her hand go round him. */
  readonly lap: Span | null;
  readonly blows: readonly Blow[];
  readonly looks: readonly Look[];
}

/** His planet, or where it was. */
const DOWN: Point = { x: 0.8, y: 1.15 };

/** By the place it goes to. */
const LEGS: Partial<Readonly<Record<Place, Leg>>> = {
  // She has just said that she is always awake. The day comes out of her, and her hand comes up under his feet and takes him
  // off his planet.
  aloft: {
    seconds: 3.8,
    when: { held: [0, 1], up: [0.95, 3.3], size: [0.95, 2.6], sunk: [1, 2.6], adrift: [1, 2.8] },
    swings: [
      { of: 'hand', by: 0.8, from: 0, peak: 0.95, stays: 1.7, until: 3.6 },
      { of: 'up', by: 0.68, from: 0.95, peak: 2.15, until: 3.8 },
      { of: 'aside', by: -0.42, from: 1, peak: 2.2, until: 3.8 },
      { of: 'lean', by: -14, from: 0.95, peak: 1.6, until: 2.5 },
      { of: 'lean', by: 9, from: 2.1, peak: 2.9, until: 3.8 }
    ],
    sky: { from: 'heart', when: [0.8, 2.7], edge: 'canary' },
    gust: { by: { x: 0.02, y: 0.95 }, from: 0.95, peak: 1.8, until: 3.7 },
    whirls: 9,
    lap: null,
    blows: [
      { at: 0.35, kick: { rot: 30, head: 130, cap: 80, armFar: -90 } },
      { at: 0.95, kick: { sq: 3.4, rot: -70, head: -170, cap: 170, armFar: -240, armNear: 140 } },
      { at: 1.7, kick: { rot: 50, head: 100, armFar: 170, armNear: -130, cap: -110 } },
      { at: 2.7, kick: { sq: -1.6, rot: -30, head: -90, armFar: -130, cap: 120 } }
    ],
    looks: [
      { at: 0.3, to: 'soles' },
      { at: 1.35, to: DOWN },
      { at: 2.7, to: 'heart' }
    ]
  },
  // He has asked her what she is. She takes him in to see it: far, small, all the way round, and out on the other side.
  deep: {
    seconds: 4.3,
    when: { held: [2.9, 4.1], up: [2.4, 4.2], size: [2.4, 4.2], sunk: [0.2, 1.4] },
    swings: [
      { of: 'hand', by: 0.7, from: 0, peak: 0.8, stays: 3, until: 4.2 },
      { of: 'into', by: 0.96, from: 0.35, peak: 2, until: 4.1 },
      { of: 'size', by: -0.74, from: 0.35, peak: 2.05, until: 4.1 },
      { of: 'up', by: 0.55, from: 2, peak: 3.1, until: 4.2 },
      { of: 'aside', by: 0.35, from: 2.2, peak: 3.2, until: 4.2 }
    ],
    sky: { from: 'heart', when: [1.35, 2.9], edge: 'canary' },
    gust: { by: { x: 0.35, y: 0.1 }, from: 0.4, peak: 2, until: 4.2 },
    whirls: 26,
    lap: [2.1, 4],
    blows: [
      { at: 0.3, kick: { sq: -2.2, rot: -80, head: -150, armFar: -220, armNear: 180, cap: 160 } },
      { at: 1.4, kick: { rot: 60, head: 120, armFar: 160, armNear: -130, cap: -100 } },
      { at: 2.6, kick: { rot: -60, head: -120, armFar: -170, armNear: 130, cap: 120 } },
      { at: 3.7, kick: { sq: 2.4, head: 110, armFar: 130, cap: -120 } }
    ],
    looks: [
      { at: 0.2, to: 'heart' },
      { at: 1.9, to: 'us' },
      { at: 3.3, to: 'heart' }
    ]
  },
  // Out there. It comes from the left all at once and takes him with it, head over heels.
  storm: {
    seconds: 3.1,
    when: { held: [0, 0.8], up: [1.2, 3], size: [1.2, 3], lean: [2, 3.1], aside: [1.6, 3], adrift: [0.6, 2.4] },
    swings: [
      { of: 'aside', by: 0.4, from: 0.5, peak: 1.35, until: 2.9 },
      { of: 'up', by: 0.5, from: 0.5, peak: 1.5, until: 3 },
      { of: 'size', by: -0.12, from: 0.5, peak: 1.5, until: 3 },
      { of: 'lean', by: 34, from: 0.45, peak: 1.2, until: 2.7 }
    ],
    sky: { from: { x: -0.05, y: 0.45 }, when: [0.35, 1.9], edge: 'orange' },
    gust: { by: { x: 1.7, y: 0.12 }, from: 0.2, peak: 1.1, until: 3.1 },
    whirls: 4,
    lap: null,
    blows: [
      { at: 0.5, kick: { sq: -1.6, rot: 210, skew: 60, head: 260, armFar: 260, armNear: 240, cap: -260 } },
      { at: 1.3, kick: { rot: -130, skew: -40, head: -190, armFar: -220, armNear: -160, cap: 200 } },
      { at: 2.2, kick: { rot: 80, head: 120, armFar: 150, cap: -120 } }
    ],
    looks: [
      { at: 0.1, to: { x: -0.1, y: 0.45 } },
      { at: 1.1, to: { x: 1.2, y: 0.6 } },
      { at: 2.3, to: 'heart' }
    ]
  },
  // And yet he has never done so much. Up, and out of it.
  high: {
    seconds: 3.3,
    when: { held: [0.1, 0.8], up: [0.6, 3.2], size: [0.6, 3.2], lean: [0.1, 0.8], aside: [0.4, 2], adrift: [0.6, 2.8] },
    swings: [
      { of: 'hand', by: 0.9, from: 0.1, peak: 0.8, stays: 1.6, until: 3.1 },
      { of: 'up', by: -0.12, from: 0.2, peak: 0.65, until: 0.95 },
      { of: 'up', by: 0.95, from: 0.8, peak: 1.85, until: 3.3 },
      { of: 'aside', by: -0.35, from: 0.8, peak: 1.9, until: 3.2 },
      { of: 'lean', by: -11, from: 0.8, peak: 1.4, until: 2.4 }
    ],
    sky: { from: { x: 0.62, y: -0.12 }, when: [0.75, 2.3], edge: 'canary' },
    gust: { by: { x: 0, y: 1.9 }, from: 0.7, peak: 1.45, until: 3.3 },
    whirls: 5,
    lap: [0.9, 2.9],
    blows: [
      { at: 0.25, kick: { sq: 3, head: 110 } },
      { at: 0.8, kick: { sq: -3.4, rot: -50, head: -160, armFar: -300, armNear: 260, cap: 230 } },
      { at: 2, kick: { rot: 40, head: 90, armFar: 150, armNear: -120, cap: -100 } },
      { at: 3, kick: { sq: 3.4, head: 150, armFar: 120, cap: -160 } }
    ],
    looks: [
      { at: 0.2, to: 'soles' },
      { at: 0.75, to: { x: 0.6, y: -0.3 } },
      { at: 2.7, to: 'heart' }
    ]
  },
  // The afternoon goes. His planet goes by under him like a sun that sets, and leaves its colour in the sky.
  dusk: {
    seconds: 3.9,
    when: { held: [0, 2.4], up: [0.4, 3.6], size: [0.4, 3.6], adrift: [0.2, 3] },
    swings: [
      { of: 'hand', by: 0.3, from: 0, peak: 1.2, stays: 2.4, until: 3.7 },
      { of: 'sunk', by: -0.9, from: 0.1, peak: 1.7, until: 3.7 },
      { of: 'up', by: 0.16, from: 0, peak: 1.2, until: 3 },
      { of: 'lean', by: 7, from: 0.4, peak: 1.8, until: 3.7 }
    ],
    sky: { from: { x: 0.81, y: 1.12 }, when: [0.9, 3], edge: 'orange' },
    gust: { by: { x: 0, y: -0.22 }, from: 0.2, peak: 1.8, until: 3.9 },
    whirls: 2,
    lap: null,
    blows: [
      { at: 0.5, kick: { head: 80, cap: -60 } },
      { at: 2, kick: { rot: 26, head: 60, armFar: 70, cap: 60 } }
    ],
    looks: [
      { at: 0.5, to: DOWN },
      { at: 3.1, to: 'heart' }
    ]
  },
  // Enough. She takes him home, and puts him down with care.
  back: {
    seconds: 3.7,
    when: { held: [3, 3.6], up: [1.5, 3], size: [0.6, 2.4], sunk: [0.7, 2.4], lean: [0, 1], adrift: [2.2, 3] },
    swings: [
      { of: 'held', by: 1, from: 0, peak: 0.7, stays: 2.9, until: 3.6 },
      { of: 'hand', by: 0.7, from: 0, peak: 0.9, stays: 2.2, until: 3.4 },
      { of: 'up', by: 0.42, from: 0.3, peak: 1.4, until: 3 },
      { of: 'aside', by: -0.2, from: 0.4, peak: 1.5, until: 2.9 },
      { of: 'lean', by: -7, from: 0.5, peak: 1.3, until: 2.6 }
    ],
    sky: { from: 'heart', when: [0.7, 2.4], edge: 'orange' },
    gust: { by: { x: 0, y: -0.5 }, from: 0.9, peak: 1.9, until: 3.1 },
    whirls: 3,
    lap: null,
    blows: [
      { at: 0.6, kick: { sq: 1.4, rot: -34, head: -90, armFar: -120, cap: 90 } },
      { at: 1.9, kick: { rot: 30, head: 80, armFar: 100, cap: -80 } },
      { at: 3, kick: { sq: 3.2, head: 140, armFar: 130, cap: -170 } }
    ],
    looks: [
      { at: 0.4, to: 'soles' },
      { at: 1.3, to: DOWN },
      { at: 3.1, to: 'heart' }
    ]
  },
  // He is on his planet already. It only gets late.
  late: {
    seconds: 2,
    when: {},
    swings: [],
    sky: { from: { x: 0.36, y: -0.15 }, when: [0.1, 1.9], edge: null },
    gust: { by: CALM, from: 0, peak: 1, until: 2 },
    whirls: 0,
    lap: null,
    blows: [],
    looks: [
      { at: 0.35, to: { x: 0.45, y: -0.1 } },
      { at: 1.5, to: 'heart' }
    ]
  }
};

/** The way to a place from the one before it, or null where nobody takes him. */
export const legTo = (place: Place): Leg | null => LEGS[place] ?? null;

const within = (value: number): number => Math.min(1, Math.max(0, value));
const smooth = (t: number): number => {
  const share = within(t);
  return share * share * (3 - 2 * share);
};
const between = ([from, until]: Span, seconds: number): number => within((seconds - from) / (until - from));

function swingAt({ from, peak, stays = peak, until }: Swing, seconds: number): number {
  if (seconds <= from || seconds >= until) return 0;
  return seconds < peak ? smooth((seconds - from) / (peak - from)) : 1 - smooth((seconds - stays) / (until - stays));
}

export function stanceAt(leg: Leg, from: Stance, to: Stance, seconds: number): Stance {
  const at = (channel: Channel): number => {
    const share = smooth(between(leg.when[channel] ?? [0, leg.seconds], seconds));
    const swung = leg.swings.reduce((sum, swing) => (swing.of === channel ? sum + swing.by * swingAt(swing, seconds) : sum), 0);
    return from[channel] + (to[channel] - from[channel]) * share + swung;
  };
  return { aside: at('aside'), up: at('up'), into: at('into'), size: at('size'), lean: at('lean'), sunk: within(at('sunk')), held: within(at('held')), hand: at('hand'), adrift: at('adrift') };
}

/** How far the next sky has spread, 0 to 1. Colours spread like something that comes closer: slowly at first, and then all at once. */
export const spreadOf = ({ sky }: Leg, seconds: number): number => (sky === null ? 0 : between(sky.when, seconds) ** 1.5);

/** How fast the far stars go by on the way. */
export function windAt({ gust, seconds: length }: Leg, from: Point, to: Point, seconds: number): Point {
  const share = smooth(seconds / length);
  const blown = swingAt(gust, seconds);
  return { x: from.x + (to.x - from.x) * share + gust.by.x * blown, y: from.y + (to.y - from.y) * share + gust.by.y * blown };
}

export const whirlingAt = ({ gust, whirls }: Leg, seconds: number): number => whirls * swingAt(gust, seconds);

/** How far round him the stars that go round him are, 0 to 1. */
export const lapAt = ({ lap }: Leg, seconds: number): number => (lap === null ? 0 : between(lap, seconds));

export const lookAt = ({ looks }: Leg, seconds: number): Look['to'] | null => looks.reduce<Look['to'] | null>((last, { at, to }) => (at <= seconds ? to : last), null);

/** With nothing solid under him he never keeps still: how far that takes him, in his heights and degrees. */
const ROCKING = { aside: 0.013, up: 0.021, lean: 2.3 } as const;

export function rocking(seconds: number, adrift: number): Pick<Stance, 'aside' | 'up' | 'lean'> {
  return {
    aside: Math.sin(seconds * 0.83) * ROCKING.aside * adrift,
    up: Math.sin(seconds * 1.27 + 1) * ROCKING.up * adrift,
    lean: (Math.sin(seconds * 0.71 + 0.4) + Math.sin(seconds * 1.63) * 0.35) * ROCKING.lean * adrift
  };
}

/** The screen he is on: his feet on his planet, her heart, how tall he is there, and how far to the right he fits, in his heights. */
export interface Ground {
  readonly home: Point;
  readonly heart: Point;
  readonly him: number;
  readonly right: number;
}

/** From his feet up to the middle of him, in his heights. He turns around it, because nothing holds him by the feet. */
export const MIDDLE = 0.45;

const inRadians = (degrees: number): number => (degrees * Math.PI) / 180;

/** How far to the right he goes, with all of him on the screen. His head goes farther the more he leans. */
const HEAD_LEANS = 0.3;
const asideOn = ({ aside, lean }: Stance, { right }: Ground): number => Math.min(aside, right - Math.max(0, Math.sin(inRadians(lean))) * HEAD_LEANS);

/** Where the middle of him is on screen. */
export function middleOf(stance: Stance, ground: Ground): Point {
  const { up, into, size } = stance;
  const { home, heart, him } = ground;
  const x = home.x + asideOn(stance, ground) * him;
  const y = home.y - (up + MIDDLE * size) * him;
  return { x: x + (heart.x - x) * into, y: y + (heart.y - y) * into };
}

/** Where his soles are, with him bent the way he is. */
export function solesOf(stance: Stance, ground: Ground): Point {
  const middle = middleOf(stance, ground);
  const leg = MIDDLE * stance.size * ground.him;
  const lean = inRadians(stance.lean);
  return { x: middle.x - Math.sin(lean) * leg, y: middle.y + Math.cos(lean) * leg };
}

/** How far what he says goes from where it is on his planet, to stay over his head. */
export function overHisHead(stance: Stance, ground: Ground): Point {
  const { up, size, lean } = stance;
  const { him } = ground;
  const bent = inRadians(lean);
  const neck = (1 - MIDDLE) * size * him;
  return { x: asideOn(stance, ground) * him + Math.sin(bent) * neck, y: (1 - size - up) * him + (1 - Math.cos(bent)) * neck };
}
