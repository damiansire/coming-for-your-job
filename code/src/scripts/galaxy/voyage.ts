// She takes him somewhere. A route says where he is at every second of the way. This runs it, lets whoever is in a hurry hurry
// it, and runs it backwards for whoever wants to go back.

import { gsap } from '../core/motion';
import type { Kick, OperatorHandle } from '../cast/operator';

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
      // It has not left yet, so there is no way back, and GSAP would never say that it is over.
      if (run.time() === 0) {
        run.pause();
        then();
        return;
      }
      run.eventCallback('onReverseComplete', then).timeScale(Math.max(1, clock.at / HURRY_SECONDS)).reverse();
    },
    stop
  };
}
