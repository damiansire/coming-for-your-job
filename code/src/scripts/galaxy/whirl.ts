// What each star does while they carry him, as plain math. Most of them make the arm he stands on, which holds him up and
// pushes him along. The rest are the galaxy that arm belongs to.

import { hash, hashBetween } from '../core/seed';
import { spotOn, type Disc, type Moment, type Spot } from './ride';

type Part = 'arm' | 'other' | 'heart' | 'loose';

/** A star's place in the whirl, before anything turns. */
export interface Berth {
  readonly part: Part;
  /** Along its arm, 0 at the end that holds him and 1 in the heart. For the loose ones, how far from the heart they turn. */
  readonly along: number;
  /** Across the arm, from -1 to 1, and mostly by the middle. */
  readonly across: number;
  /** Off the disc, from -1 to 1. */
  readonly lift: number;
  readonly angle: number;
  readonly size: number;
}

export interface Place extends Spot {
  /** How much of its size it has here. The ones that flow go out at one end and come back in at the other unseen. */
  readonly shown: number;
  /** Where it was a moment ago, for the ones that leave a trail. */
  readonly tail: Spot | null;
  /** On this side of him, so it goes over his legs. */
  readonly isInFront: boolean;
}

/** How the stars are shared out, up to which roll each part goes. */
const SHARES = { arm: 0.6, other: 0.73, heart: 0.82 } as const;
/** How far around the heart an arm winds. */
const WIND = 4.4;
const ARM = {
  /** How much of it a star goes along in a second. They come from the heart and end up under his feet. */
  flow: 0.12,
  /** They crowd where he is, and they are the ones that have to be seen. */
  crowds: 2.2,
  bright: 1.3,
  /** What goes past his feet, and how much of it is still in the heart before it comes out. */
  past: 0.05,
  rolled: 0.6,
  /** Half of its width, in his heights, and what is left of it near the heart. */
  half: 0.27,
  thin: 0.3,
  /** How much of it is round at the end. */
  round: 0.045,
  /** Around him its sides come up, and so does the end, so he is held and not only stood on. How far along, and how high. */
  holds: 0.055,
  side: 0.8,
  end: 1.5,
  thick: 0.34,
  /** How far from the middle of the arm its near side starts, and how far up him it goes, in his heights: never over his face. */
  near: 0.1,
  chest: 0.44
} as const;
const OTHER = { reach: 1.18, crowds: 1.15, half: 0.1 } as const;
const HEART = { reach: 0.17, lift: 0.08, turns: 0.5 } as const;
const LOOSE = { from: 0.28, to: 1.32, lift: 0.1 } as const;
/** How long ago the end of a trail is, in seconds. */
const TRAIL_SECONDS = 0.05;

const within = (value: number): number => Math.min(1, Math.max(0, value));

export function berthOf(key: number): Berth {
  const roll = hash(key + 0.433);
  const part: Part = roll < SHARES.arm ? 'arm' : roll < SHARES.other ? 'other' : roll < SHARES.heart ? 'heart' : 'loose';
  return {
    part,
    along: hash(key + 0.519),
    across: hash(key + 0.547) + hash(key + 0.563) - 1,
    lift: hashBetween(key + 0.587, -1, 1),
    angle: hash(key + 0.613) * Math.PI * 2,
    size: 0.7 + Math.pow(hash(key + 0.641), 2.4) * 1.5
  };
}

function inTheArm({ along: start, across, lift }: Berth, disc: Disc, moment: Moment, seconds: number): Place {
  const along = (((start - seconds * ARM.flow) % 1) + 1) % 1;
  const end = ARM.rolled - (ARM.rolled + ARM.past) * moment.unrolled;
  const at = end + along ** ARM.crowds * (1 - end);
  const reach = moment.reach * (1 - Math.max(0, at)) ** 0.85;
  // In the units of the disc, so the perspective makes it wide by him and narrow on the far side.
  const half = (ARM.half * disc.way.him) / (disc.radius * disc.near);
  const width = half * Math.min(1, ARM.thin + reach) * Math.sqrt(within((at - end) / ARM.round));
  const held = Math.exp(-((at / ARM.holds) ** 2)) * moment.unrolled;
  const past = Math.max(0, -at) / ARM.past;
  const up = half * (across * across * ARM.side * held + past * past * ARM.end * held) + width * lift * ARM.thick;
  const spot = spotOn(disc, reach + across * width, moment.angle + at * WIND, up);
  // While he is on the near side of the heart the outer half of the arm is closer to us, and on the far side the inner one.
  const isInFront = held > 0.3 && across * Math.sin(moment.angle) > ARM.near && moment.feet.y - spot.y < disc.way.him * moment.size * ARM.chest;
  return { ...spot, shown: Math.min(1, along / 0.02, (1 - along) / 0.12) * ARM.bright, tail: null, isInFront };
}

/** Where a star is while they carry him. */
export function whirlAt(berth: Berth, disc: Disc, moment: Moment, seconds: number): Place {
  const { part, along, across, lift, angle } = berth;
  switch (part) {
    case 'arm':
      return inTheArm(berth, disc, moment, seconds);
    case 'other': {
      const at = along ** OTHER.crowds;
      const reach = OTHER.reach * (1 - at) ** 0.85;
      const width = OTHER.half * Math.min(1, ARM.thin + reach);
      return { ...spotOn(disc, reach + across * width, moment.angle + Math.PI + at * WIND, lift * width * 0.4), shown: 0.85, tail: null, isInFront: false };
    }
    case 'heart': {
      const reach = HEART.reach * Math.sqrt(along);
      const bulge = Math.sqrt(1 - along);
      return { ...spotOn(disc, reach, angle + moment.angle - seconds * HEART.turns, lift * HEART.lift * bulge), shown: 1.15, tail: null, isInFront: false };
    }
    case 'loose': {
      const reach = LOOSE.from + (LOOSE.to - LOOSE.from) * along;
      const here = angle + moment.angle;
      // The disc turns against the clock, so what it leaves behind is on the other side.
      const behind = moment.pace * TRAIL_SECONDS;
      return {
        ...spotOn(disc, reach, here, lift * LOOSE.lift),
        shown: 0.8,
        tail: behind < 0.004 ? null : spotOn(disc, reach, here + behind, lift * LOOSE.lift),
        isInFront: false
      };
    }
    default: {
      const unknown: never = part;
      throw new Error(`No part called ${String(unknown)}`);
    }
  }
}
