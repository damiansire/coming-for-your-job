// The last screen, as plain math: how the question is set in stars instead of in ink, and the way a new star takes from the
// line it was written on to its place in the galaxy.

import { hash, hashBetween } from '../core/seed';
import type { Ink } from './print';
import type { Point } from './shapes';

/** Of the stars that draw, the ones that set the question. The rest are the galaxy it came out of, open around it. */
export const QUESTION_SHARE = 0.46;

/** What makes one dot of the question different from the next, so the letters read as stars that came together. */
export interface Grain {
  /** Of the size the print gives it. */
  readonly size: number;
  readonly ink: Ink;
  /** How far it has wandered from its place in the letter, in steps of the print. Most have not. */
  readonly x: number;
  readonly y: number;
  /** How fast it comes and goes, in turns per second. Zero holds still. */
  readonly twinkle: number;
}

const GRAIN = { faint: 0.18, bright: 0.94, strays: 0.04, strayReach: 2.4, twinkles: 0.3 } as const;
/** Nearly all of it is the paper of the brightest stars. A little of the rest of the galaxy keeps it from being one flat ink. */
const TINTS = { canary: 0.022, orange: 0.03, pale: 0.11 } as const;

export function grainOf(key: number): Grain {
  const light = hash(key + 0.31);
  const tint = hash(key + 0.43);
  const strays = hash(key + 0.57) < GRAIN.strays;
  return {
    size: light < GRAIN.faint ? hashBetween(key + 0.61, 0.4, 0.68) : light < GRAIN.bright ? hashBetween(key + 0.61, 0.8, 1) : 1.28,
    ink: tint < TINTS.canary ? 'canary' : tint < TINTS.orange ? 'orange' : tint < TINTS.pale ? 'pale' : 'paper',
    x: strays ? hashBetween(key + 0.67, -GRAIN.strayReach, GRAIN.strayReach) : 0,
    y: strays ? hashBetween(key + 0.73, -GRAIN.strayReach, GRAIN.strayReach) : 0,
    twinkle: hash(key + 0.79) < GRAIN.twinkles ? hashBetween(key + 0.83, 0.12, 0.4) : 0
  };
}

const SHINE = { every: 11, width: 0.055, from: -0.75, to: 0.75 } as const;

/** A light that goes along the question once in a while, 0 to 1. Along runs from -0.5, its first letter, to 0.5. */
export function shineAt(along: number, clock: number): number {
  const where = SHINE.from + ((clock / SHINE.every) % 1) * (SHINE.to - SHINE.from) * 2;
  const away = (along - where) / SHINE.width;
  return Math.exp(-away * away);
}

/** The few stars that flash, the pixels a flash grows through and how long each lasts. */
const GLINT = { share: 0.0045, sizes: [1, 2, 3, 3, 2, 1], frame: 0.09, every: { min: 4.5, max: 11 } } as const;

export const glints = (key: number): boolean => hash(key + 0.87) < GLINT.share;

/** How many pixels long the arms of this star's flash are right now. Zero nearly always. */
export function glintAt(key: number, clock: number): number {
  const every = hashBetween(key + 0.89, GLINT.every.min, GLINT.every.max);
  const since = (clock + hash(key + 0.93) * every) % every;
  return GLINT.sizes[Math.floor(since / GLINT.frame)] ?? 0;
}

/** The room the question keeps for itself. The sky around it is measured with it: 1 is its edge, whatever the direction. */
export interface Room {
  readonly x: number;
  readonly y: number;
  readonly rx: number;
  readonly ry: number;
}

export interface Polar {
  /** Clockwise on screen, from the right. */
  readonly angle: number;
  readonly reach: number;
}

export function polarOf(point: Point, room: Room): Polar {
  const dx = (point.x - room.x) / room.rx;
  const dy = (point.y - room.y) / room.ry;
  return { angle: Math.atan2(dy, dx), reach: Math.hypot(dx, dy) };
}

export const pointOf = ({ angle, reach }: Polar, room: Room): Point => ({
  x: room.x + Math.cos(angle) * reach * room.rx,
  y: room.y + Math.sin(angle) * reach * room.ry
});

const TURN = Math.PI * 2;

/** How much there is to go from one angle to another the way the galaxy turns, so a star looks carried and not thrown. */
export function turnTo(from: number, to: number): number {
  const turn = (to - from) % TURN;
  return turn <= 0 ? turn + TURN : turn;
}

/** The share of the flight in which it only goes up, the one it needs to get to the galaxy, and when it looks for its place. */
const FLIGHT = { rises: 0.12, joins: 0.42, lands: 0.62 } as const;

const smooth = (t: number): number => {
  const share = Math.min(1, Math.max(0, t));
  return share * share * (3 - 2 * share);
};

/** Whoever is standing by the line: where his feet are, how tall he is, and how much screen there is beside him, where there is less. */
export interface Standing extends Point {
  readonly tall: number;
  readonly beside: number;
}

export interface Pass extends Point {
  /** On this side of him, or behind him. */
  readonly isInFront: boolean;
}

/**
 * Before it goes up, a new star goes round him, from his feet to over his head. In shares of the way, how long it takes to get
 * to him and when it starts to climb. In shares of his height, how wide and how open the turn is, and from where to where it goes.
 */
const CLIMB = { joins: 0.5, starts: 0.28, turns: 1.2, across: 0.5, down: 0.13, low: 0.16, high: 1.24 } as const;

export function aroundHim(t: number, from: Point, him: Standing): Pass {
  // It comes in by the side it was written on, and goes on the way the galaxy turns: behind him from the left, in front from the right.
  const angle = (from.x < him.x ? Math.PI : 0) + TURN * CLIMB.turns * Math.max(0, t) ** 1.3;
  const height = CLIMB.low + (CLIMB.high - CLIMB.low) * smooth((t - CLIMB.starts) / (1 - CLIMB.starts));
  const round = pointOf({ angle, reach: 1 }, { x: him.x, y: him.y - him.tall * height, rx: Math.min(him.tall * CLIMB.across, him.beside), ry: him.tall * CLIMB.down });
  // Always between the line and the turn, and the turn never wider than the screen lets it, so nobody loses sight of it.
  const joined = smooth(t / CLIMB.joins);
  return { x: from.x + (round.x - from.x) * joined, y: from.y + (round.y - from.y) * joined, isInFront: Math.sin(angle) > 0 };
}

/** Less than this and it would look dropped there. It goes once more round the question. */
const SHORTEST_WAY = TURN / 3;

/** Up from the line, round the question as far out as cruise says, and in. */
export function flightAt(t: number, from: Polar, to: Polar, cruise: number): Polar {
  const turn = turnTo(from.angle, to.angle);
  const way = turn < SHORTEST_WAY ? turn + TURN : turn;
  const joined = smooth(t / FLIGHT.joins);
  const landed = smooth((t - FLIGHT.lands) / (1 - FLIGHT.lands));
  return {
    angle: from.angle + way * smooth((t - FLIGHT.rises) / (1 - FLIGHT.rises)),
    reach: from.reach + (cruise - from.reach) * joined + (to.reach - cruise) * landed
  };
}
