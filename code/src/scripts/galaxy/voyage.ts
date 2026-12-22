// She takes him somewhere. A route says where he is at every second of the way. This runs it, lets whoever is in a hurry hurry
// it, and runs it backwards for whoever wants to go back.

import { gsap } from '../core/motion';
import type { Kick, OperatorHandle } from '../cast/operator';
import { discThrough, momentAt, RIDE_SECONDS, spotOn, TIMES, type Around, type Disc, type Way } from './ride';
import type { Ride } from './sky';

export interface Route {
  readonly seconds: number;
  /** What each moment does to him, on top of being carried. */
  readonly blows: readonly { readonly at: number; readonly kick: Kick }[];
  /** Puts everything where it is at this second. */
  paint(seconds: number): void;
  /** The screen has another size. It is painted again right after. */
  relay(): void;
  /** It is over, or something else starts. */
  end(): void;
}

export interface Voyage {
  /** Arrived runs once he is there. */
  leave(route: Route, arrived: () => void): void;
  isUnderWay(): boolean;
  /** The screen has another size. The route goes on from where it was. */
  relay(): void;
  /** Whatever is left goes by in less than a second. Nothing is skipped, so nothing jumps. */
  hurry(): void;
  /** All the way back, just as fast, and then what was asked for. */
  turnBack(then: () => void): void;
  stop(): void;
}

const HURRY_SECONDS = 0.85;

export function createVoyage(him: () => OperatorHandle | null): Voyage {
  const clock = { at: 0 };
  let route: Route | null = null;
  let run: gsap.core.Timeline | null = null;
  let letGo: (() => void) | null = null;

  const stop = (): void => {
    if (run === null) return;
    run.kill();
    run = null;
    letGo?.();
    letGo = null;
    route?.end();
    route = null;
  };

  return {
    leave(next, arrived) {
      stop();
      route = next;
      clock.at = 0;
      him()?.alReposo();
      letGo = him()?.hold() ?? null;
      run = gsap
        .timeline({ onComplete: arrived })
        .to(clock, { at: next.seconds, duration: next.seconds, ease: 'none', onUpdate: () => next.paint(clock.at) }, 0);
      for (const { at, kick } of next.blows) run.call(() => him()?.kick(kick), [], at);
      next.paint(0);
    },
    isUnderWay: () => run !== null,
    relay() {
      route?.relay();
      route?.paint(clock.at);
    },
    hurry() {
      // Also for whoever was on the way back and changes their mind.
      if (route !== null) run?.play().timeScale(Math.max(1, (route.seconds - clock.at) / HURRY_SECONDS));
    },
    turnBack(then) {
      if (run === null) return;
      run.eventCallback('onReverseComplete', then).timeScale(Math.max(1, clock.at / HURRY_SECONDS)).reverse();
    },
    stop
  };
}

/** What the page lends the last ride. */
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

/** How far down his planet goes, in his heights: enough for all of it to leave the screen, with its air. */
export const SINKS = 0.95;
/** Where he bends from, as shares of the box he is drawn in. */
const FEET = '50% 97%';
const GLANCE_SECONDS = 0.09;
const BLOWS: Route['blows'] = [
  // He sees it coming.
  { at: 0.4, kick: { sq: 1.4, rot: 34, head: 120, cap: 80, armFar: -90 } },
  // It has him.
  { at: TIMES.picks, kick: { sq: 3.2, rot: -80, head: -170, cap: 150, armFar: -220, armNear: 120 } },
  // Nothing holds him but stars, and they do not keep still.
  { at: 1.45, kick: { rot: 46, head: 90, armFar: 150, armNear: -120, cap: -90 } },
  { at: 1.95, kick: { sq: 0.9, rot: -52, head: -120, armFar: -170, cap: 120 } },
  { at: 2.6, kick: { rot: 58, head: 120, armFar: 160, armNear: 110, cap: -110 } },
  { at: 3.25, kick: { sq: 0.9, rot: -40, head: -100, armFar: -150, cap: 90 } },
  { at: 3.85, kick: { rot: 44, head: 90, armFar: 140, armNear: -120, cap: -90 } },
  // Into the night, and closest to the glass.
  { at: 4.5, kick: { sq: 1.3, rot: -62, head: -140, cap: 130, armFar: -180, armNear: 120 } },
  // It lets go of him, and he lands.
  { at: TIMES.lets, kick: { sq: -2.4, rot: 40, armFar: -260, armNear: 200, cap: 220 } },
  { at: TIMES.lands, kick: { sq: 5, head: 190, armFar: 190, cap: -200 } }
];
/** While he goes by the glass he looks at whoever is on the other side of it. */
const LOOKS_AT_US = [4.35, 5.35] as const;

/** The way to the last screen: all the way round her heart and home, under another sky (ride.ts). */
export function lastRide(lent: Lent): Route {
  const { stage, figure, ground } = lent;
  let disc: Disc = discThrough(lent.way());
  let around: Around | null = null;
  let glancedAt = -Infinity;
  figure.style.transformOrigin = FEET;

  /** The arm while it comes for him, then where they are taking him, and us as he goes by. */
  const glance = (seconds: number, reach: number, angle: number, unrolled: number): void => {
    const him = lent.him();
    if (him === null || Math.abs(seconds - glancedAt) < GLANCE_SECONDS) return;
    glancedAt = seconds;
    if (seconds > LOOKS_AT_US[0] && seconds < LOOKS_AT_US[1]) {
      him.lookAtViewer();
      return;
    }
    const at = seconds < TIMES.picks ? spotOn(disc, reach, angle + (1 - unrolled) * 1.4) : disc.way.heart;
    const box = stage.getBoundingClientRect();
    him.lookAtClient(box.left + at.x, box.top + at.y);
  };

  return {
    seconds: RIDE_SECONDS,
    blows: BLOWS,
    paint(seconds) {
      const moment = momentAt(disc, seconds);
      const { feet, size, lean, sunk, reach, angle, unrolled } = moment;
      const { home, him: tall } = disc.way;
      lent.carry({ disc, moment, seconds });
      figure.style.transform = `translate(${(feet.x - home.x).toFixed(1)}px, ${(feet.y - home.y).toFixed(1)}px) rotate(${lean.toFixed(2)}deg) scale(${size.toFixed(4)})`;
      for (const { style } of ground) style.translate = `0 ${(sunk * SINKS * tall).toFixed(1)}px`;
      glance(seconds, reach, angle, unrolled);
      if (moment.around === around) return;
      around = moment.around;
      stage.dataset['ride'] = around;
      lent.entered(around);
    },
    relay() {
      disc = discThrough(lent.way());
    },
    end() {
      lent.carry(null);
      figure.style.transform = '';
      figure.style.transformOrigin = '';
      for (const { style } of ground) style.translate = '';
      delete stage.dataset['ride'];
    }
  };
}
