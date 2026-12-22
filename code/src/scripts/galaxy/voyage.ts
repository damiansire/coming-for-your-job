// She takes him for a ride. This moves him and leaves his planet behind along the way that ride.ts works out, tells the sky
// where he is on every frame, and lets whoever is in a hurry hurry it, or run it backwards.

import { gsap } from '../core/motion';
import type { Kick, OperatorHandle } from '../cast/operator';
import { discThrough, momentAt, RIDE_SECONDS, spotOn, TIMES, type Around, type Disc, type Way } from './ride';
import type { Ride } from './sky';

/** What the page lends it. */
export interface Lent {
  readonly stage: HTMLElement;
  /** Him, with his feet on the ground. */
  readonly figure: HTMLElement;
  /** What stays behind: his planet and what is stuck in it. */
  readonly ground: readonly ElementCSSInlineStyle[];
  /** Where the ride goes on the screen there is now. */
  way(): Way;
  him(): OperatorHandle | null;
  carry(ride: Ride | null): void;
  /** What is around him is something else from now on. */
  entered(around: Around): void;
}

export interface Voyage {
  /** Arrived runs once he is back on his planet. */
  leave(arrived: () => void): void;
  isUnderWay(): boolean;
  /** The screen has another size. The ride goes on from where it was. */
  relay(): void;
  /** Whatever is left goes by in less than a second. Nothing is skipped, so nothing jumps. */
  hurry(): void;
  /** All the way back, just as fast, and then what was asked for. */
  turnBack(then: () => void): void;
  /** It is over, or something else starts. Everything is where it was. */
  stop(): void;
}

const HURRY_SECONDS = 0.85;
/** How far down his planet goes, in his heights: enough for all of it to leave the screen, with its air. */
const SINKS = 0.95;
/** Where he bends from, as shares of the box he is drawn in. */
const FEET = '50% 97%';
const GLANCE_SECONDS = 0.09;
/** What each moment does to him, on top of being carried. */
const BLOWS: readonly (readonly [number, Kick])[] = [
  // He sees it coming.
  [0.4, { sq: 1.4, rot: 34, head: 120, cap: 80, armFar: -90 }],
  // It has him.
  [TIMES.picks, { sq: 3.2, rot: -80, head: -170, cap: 150, armFar: -220, armNear: 120 }],
  // Nothing holds him but stars, and they do not keep still.
  [1.45, { rot: 46, head: 90, armFar: 150, armNear: -120, cap: -90 }],
  [1.95, { sq: 0.9, rot: -52, head: -120, armFar: -170, cap: 120 }],
  [2.6, { rot: 58, head: 120, armFar: 160, armNear: 110, cap: -110 }],
  [3.25, { sq: 0.9, rot: -40, head: -100, armFar: -150, cap: 90 }],
  [3.85, { rot: 44, head: 90, armFar: 140, armNear: -120, cap: -90 }],
  // Into the night, and closest to the glass.
  [4.5, { sq: 1.3, rot: -62, head: -140, cap: 130, armFar: -180, armNear: 120 }],
  // It lets go of him.
  [TIMES.lets, { sq: -2.4, rot: 40, armFar: -260, armNear: 200, cap: 220 }],
  [TIMES.lands, { sq: 5, head: 190, armFar: 190, cap: -200 }]
];
/** The bounce after he lands, in the units he is drawn in. */
const BOUNCE = 9;
/** While he goes by the glass he looks at whoever is on the other side of it. */
const LOOKS_AT_US = [4.35, 5.35] as const;

export function createVoyage(lent: Lent): Voyage {
  const { stage, figure, ground } = lent;
  const clock = { at: 0 };
  let disc: Disc | null = null;
  let run: gsap.core.Timeline | null = null;
  let letGo: (() => void) | null = null;
  let around: Around | null = null;
  let glancedAt = -Infinity;

  /** The arm while it comes for him, then where they are taking him, and us as he goes by. */
  const glance = (over: Disc, reach: number, angle: number, unrolled: number): void => {
    const him = lent.him();
    if (him === null || Math.abs(clock.at - glancedAt) < GLANCE_SECONDS) return;
    glancedAt = clock.at;
    if (clock.at > LOOKS_AT_US[0] && clock.at < LOOKS_AT_US[1]) {
      him.lookAtViewer();
      return;
    }
    const at = clock.at < TIMES.picks ? spotOn(over, reach, angle + (1 - unrolled) * 1.4) : over.way.heart;
    const box = stage.getBoundingClientRect();
    him.lookAtClient(box.left + at.x, box.top + at.y);
  };

  const paint = (): void => {
    if (disc === null) return;
    const moment = momentAt(disc, clock.at);
    const { feet, size, lean, sunk, reach, angle, unrolled } = moment;
    const { home, him: tall } = disc.way;
    lent.carry({ disc, moment, seconds: clock.at });
    figure.style.transform = `translate(${(feet.x - home.x).toFixed(1)}px, ${(feet.y - home.y).toFixed(1)}px) rotate(${lean.toFixed(2)}deg) scale(${size.toFixed(4)})`;
    for (const { style } of ground) style.translate = `0 ${(sunk * SINKS * tall).toFixed(1)}px`;
    glance(disc, reach, angle, unrolled);
    if (moment.around === around) return;
    around = moment.around;
    stage.dataset['ride'] = around;
    lent.entered(around);
  };

  const stop = (): void => {
    if (run === null) return;
    run.kill();
    run = null;
    disc = null;
    around = null;
    letGo?.();
    letGo = null;
    lent.carry(null);
    figure.style.transform = '';
    figure.style.transformOrigin = '';
    for (const { style } of ground) style.translate = '';
    delete stage.dataset['ride'];
  };

  return {
    leave(arrived) {
      stop();
      disc = discThrough(lent.way());
      clock.at = 0;
      glancedAt = -Infinity;
      lent.him()?.alReposo();
      letGo = lent.him()?.hold() ?? null;
      figure.style.transformOrigin = FEET;
      run = gsap.timeline({ onComplete: arrived }).to(clock, { at: RIDE_SECONDS, duration: RIDE_SECONDS, ease: 'none', onUpdate: paint }, 0);
      for (const [at, blow] of BLOWS) run.call(() => lent.him()?.kick(blow), [], at);
      run.call(() => lent.him()?.hop(BOUNCE), [], TIMES.lands + 0.02);
      paint();
    },
    isUnderWay: () => run !== null,
    relay() {
      if (run === null) return;
      disc = discThrough(lent.way());
      paint();
    },
    hurry() {
      // Also for whoever was on the way back and changes their mind.
      run?.play().timeScale(Math.max(1, (RIDE_SECONDS - clock.at) / HURRY_SECONDS));
    },
    turnBack(then) {
      if (run === null) return;
      run.eventCallback('onReverseComplete', then).timeScale(Math.max(1, clock.at / HURRY_SECONDS)).reverse();
    },
    stop
  };
}
