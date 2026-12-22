// Her hand, as plain math: the stars that hold him while he is off his planet. They come up from under the screen, crowd
// under his feet and leave past him, so it never stops moving even when he does. Distances are in his heights.

import { hash, hashBetween } from '../core/seed';
import type { Point } from './shapes';

/** A star's place in the hand, before anything flows. */
export interface Finger {
  /** Along the way they go, 0 where they come up and 1 where they leave. */
  readonly along: number;
  /** Across it, from -1 to 1, and mostly by the middle. */
  readonly across: number;
  /** From the far side of him, -1, to this side, 1. */
  readonly near: number;
  readonly size: number;
  /** When it comes, among the others. */
  readonly delay: number;
  /** One of the few that go round him. */
  readonly runs: boolean;
}

export interface Grip {
  /** The soles of his feet, how tall he looks there, in pixels, and how big the hand is next to him. */
  readonly feet: Point;
  readonly tall: number;
  readonly hand: number;
  /** How much of the hand is there, 0 to 1. */
  readonly held: number;
  /** How far the stars have flowed along it, in ways gone. */
  readonly flowed: number;
  /** How far round him the ones that run have gone, 0 to 1. At either end they are in the hand like the rest. */
  readonly lap: number;
}

export interface Held extends Point {
  readonly size: number;
  /** On this side of him, so it goes over his shoes. */
  readonly isInFront: boolean;
}

/** Where on the way his feet are, and what share of the stars has yet to get to them. */
const PALM = 0.68;
const BEFORE = 0.56;
/** They slow down under him, so that is where most of them are, and not all in the same place. */
const CROWDS = 1.6;
const SCATTER = 0.34;
/** The way: from under him on the left, along his feet, and up on his right. */
const COMES = { x: -1.45, y: 1.05 } as const;
const LEAVES = { x: 0.92, y: -0.58 } as const;
/** Half of its width: at its ends, and how much more under him. The stars there are bigger too. */
const HALF = { end: 0.05, palm: 0.17, spread: 0.22 } as const;
const PALM_GROWS = 0.4;
/** How far under the soles it goes, and how much lower its near side is. */
const UNDER = 0.05;
const NEARER = 0.07;
/** The ones that go round him go in a ribbon this thick, and take this share of the lap to leave the hand and to come back to it. */
const LAP = { share: 0.3, turns: 2, trails: 0.42, reach: 0.5, thick: 0.1, tilt: 0.2, from: 0.02, until: 0.95, joins: 0.16 } as const;
/** How many of them, out of all, are on their way at once when the hand comes or goes. */
const TRICKLES = 0.5;
/** Where they are before they have him, from their place in the hand, and after they let go of him. */
const AWAY = { x: -0.45, y: 1.15 } as const;

const within = (value: number): number => Math.min(1, Math.max(0, value));
const smooth = (value: number): number => within(value) ** 2 * (3 - 2 * within(value));

export function fingerOf(key: number): Finger {
  return {
    along: hash(key + 0.371),
    across: hash(key + 0.389) + hash(key + 0.397) - 1,
    near: hashBetween(key + 0.409, -1, 1),
    size: 0.75 + Math.pow(hash(key + 0.421), 2.2) * 1.7,
    delay: hash(key + 0.443),
    runs: hash(key + 0.457) < LAP.share
  };
}

/** How much of the way up to the hand a star has gone. They come one after another, so half a hand is half of its stars. */
const inHand = ({ delay }: Finger, held: number): number => smooth((held * (1 + TRICKLES) - delay) / TRICKLES);

/** The middle of the hand at some point of the way, from the soles of his feet. */
function wayAt(at: number): Point {
  if (at < PALM) {
    const left = (PALM - at) / PALM;
    return { x: COMES.x * left ** 1.1, y: UNDER + (COMES.y - UNDER) * left ** 1.7 };
  }
  const past = (at - PALM) / (1 - PALM);
  return { x: LEAVES.x * past ** 0.9, y: UNDER + (LEAVES.y - UNDER) * past ** 1.9 };
}

export function handAt(finger: Finger, { feet, tall, hand, held, flowed, lap }: Grip): Held {
  const { along, across, near, size, runs, delay } = finger;
  const gone = (((along + flowed) % 1) + 1) % 1;
  const at = gone < BEFORE ? PALM * (1 - ((BEFORE - gone) / BEFORE) ** CROWDS) : PALM + (1 - PALM) * ((gone - BEFORE) / (1 - BEFORE)) ** CROWDS;
  const way = wayAt(at);
  const underHim = Math.exp(-(((at - PALM) / HALF.spread) ** 2));
  // However big it is, it is right under his soles that it has him.
  const y = UNDER + (way.y - UNDER) * hand + across * (HALF.end + HALF.palm * underHim) * hand + Math.max(0, near) * NEARER;
  const share = inHand(finger, held);
  const away = (1 - share) * (0.6 + 0.8 * delay);
  const resting: Held = {
    x: feet.x + ((way.x + (delay - 0.5) * SCATTER * underHim) * hand + AWAY.x * away) * tall,
    y: feet.y + (y + AWAY.y * away) * tall,
    size: size * (1 + PALM_GROWS * underHim) * within(gone / 0.14) * within((1 - gone) / 0.2) * within(share * 2.2),
    isInFront: near > 0.25 && Math.abs(way.x) * hand < 0.42
  };
  const out = runs ? smooth(Math.min(lap, 1 - lap) / LAP.joins) : 0;
  if (out === 0) return resting;
  // Up and around him, and back into the hand.
  const angle = (lap * LAP.turns + delay * LAP.trails) * Math.PI * 2;
  const reach = LAP.reach * (0.85 + 0.25 * delay) + LAP.thick * near;
  const height = LAP.from + (LAP.until - LAP.from) * Math.sin(lap * Math.PI) * (0.75 + 0.25 * delay) + LAP.thick * across;
  const mix = (from: number, to: number): number => from + (to - from) * out;
  return {
    x: mix(resting.x, feet.x + Math.cos(angle) * reach * tall),
    y: mix(resting.y, feet.y - (height - Math.sin(angle) * LAP.tilt) * tall),
    size: mix(resting.size, size * (0.6 + 0.9 * delay)),
    isInFront: out < 0.5 ? resting.isInFront : Math.sin(angle) > 0
  };
}
