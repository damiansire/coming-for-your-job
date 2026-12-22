// Where he is while they talk. One record says how she has him (course.ts). Going to another place, a gust or a fall only ease
// that record, and on every frame this puts him, what he says, his planet and her hand where it says.

import { gsap } from '../core/motion';
import type { Kick, OperatorHandle } from '../cast/operator';
import type { Place } from '../../content/galaxy-talk';
import { GROUND, isOnTheGround, lapAt, legTo, lookAt, middleOf, MIDDLE, overHisHead, PLACES, rocking, solesOf, spreadOf, stanceAt, whirlingAt, windAt, type Ground, type Stance } from './course';
import type { Grip } from './hand';
import type { Point } from './shapes';
import type { Tide } from './sky';
import { SINKS, type Route } from './voyage';

export interface Crew {
  readonly stage: HTMLElement;
  readonly figure: HTMLElement;
  /** What stays behind when she takes him: his planet and what is stuck in it. */
  readonly ground: readonly ElementCSSInlineStyle[];
  /** Where what he says is, which goes where he goes. */
  readonly balloon: HTMLElement;
  him(): OperatorHandle | null;
  /** prefers-reduced-motion. He stays on his planet then, and only the sky changes. */
  isStill(): boolean;
  /** The screen there is now. Asked for again only when it changes. */
  measure(): Ground;
  hold(grip: Grip | null): void;
  tint(tide: Tide | null): void;
  /** How fast the far stars go by, and how much faster than usual she turns. */
  blow(wind: Point, whirling: number): void;
  /** The sky is that of this place from now on. */
  entered(place: Place): void;
}

/** How far he can go with what he says still on the screen: up, in his heights, and what he says to the right, in pixels. */
export interface Room {
  readonly up: number;
  readonly right: number;
}
const ALL_OF_IT: Room = { up: Infinity, right: Infinity };

export interface Carrier {
  /** He belongs in this place from now on, as far as there is room. If he is anywhere else he goes there, with no ceremony. */
  belong(place: Place, room: Room): void;
  /** What he says takes more or less than it did, or the screen does. */
  fit(room: Room): void;
  /** How she takes him to the next place, or null if it is where he already is. */
  wayTo(place: Place): Route | null;
  /** Everything about where he is goes back to how it is before the talk. */
  relay(): void;
  /** How far what he says is from where the stylesheet puts it, once he is where he belongs, and right now. */
  offset(): { readonly rest: Point; readonly now: Point };
  /** Some of her stars go round him, and he goes up with them. */
  lap(): void;
  /** They go out under him. He falls, and they catch him. */
  drop(): void;
  /** They run under his feet, and he does not get anywhere. */
  run(): void;
  leaveAlone(): void;
  /** Up and down for joy: from her hand if he is in it, or from his planet. */
  hop(): void;
  /** Something goes by and takes him along a little, to the right or to the left. At 1 it is all there is out there. */
  gust(side: 1 | -1, strength: number): void;
  step(time: number, deltaMs: number): void;
}

/** The middle of him in the box he is drawn in. */
const ORIGIN = `50% ${((0.97 - MIDDLE) * 100).toFixed(0)}%`;
const SETTLES_SECONDS = 0.9;
/** How much of her hand goes past his feet in a second. */
const FLOW = 0.17;
const LAP_SECONDS = 1.9;
/** How much smaller his planet looks once it is out of sight. */
const PLANET_SHRINKS = 0.5;
const MAX_STEP = 0.05;

type Mutable<T> = { -readonly [K in keyof T]: T[K] };

/** What something that happens to him adds to how she has him. Nothing, once it is over. */
const NOTHING = { aside: 0, up: 0, size: 0, lean: 0, held: 0 } as const;
const GLANCE_SECONDS = 0.1;

export function createCarrier(crew: Crew): Carrier {
  const { stage, figure, ground, balloon } = crew;
  // Everything GSAP eases lives here. The rest only reads it.
  const pose: Mutable<Stance> = { ...GROUND };
  const swayed: Record<keyof typeof NOTHING, number> = { ...NOTHING };
  const hand = { lap: 0, flow: 1 };
  let place: Place = 'home';
  let room = ALL_OF_IT;
  let screen: Ground | null = null;
  let flowed = 0;
  let isTravelling = false;
  let hasLanded = true;
  let clock = 0;
  let gesture: gsap.core.Timeline | null = null;

  /** Where what he says is with him like this. It stops at the edge of the screen. */
  const saidIn = (stance: Stance, over: Ground): Point => {
    const { x, y } = overHisHead(stance, over);
    return { x: Math.min(x, room.right), y };
  };

  /** How she has him in a place, as high as what he says lets him go. */
  const restIn = (where: Place): Stance => {
    const { stance } = PLACES[where];
    return { ...stance, up: Math.min(stance.up, room.up) };
  };

  const stanceNow = (): Stance => ({
    ...pose,
    aside: pose.aside + swayed.aside,
    up: pose.up + swayed.up,
    size: pose.size + swayed.size,
    lean: pose.lean + swayed.lean,
    held: Math.min(1, Math.max(0, pose.held + swayed.held))
  });

  const land = (): void => {
    if (hasLanded) return;
    hasLanded = true;
    figure.style.transform = '';
    figure.style.transformOrigin = '';
    balloon.style.translate = '';
    for (const { style } of ground) {
      style.translate = '';
      style.scale = '';
    }
    stage.toggleAttribute('data-aloft', false);
    crew.hold(null);
  };

  const paint = (): void => {
    const steady = stanceNow();
    if (isOnTheGround(steady)) {
      land();
      return;
    }
    if (hasLanded) {
      hasLanded = false;
      figure.style.transformOrigin = ORIGIN;
    }
    const over = (screen ??= crew.measure());
    stage.toggleAttribute('data-aloft', steady.up > 0 || steady.into > 0 || steady.sunk > 0);
    const rock = rocking(clock, steady.adrift);
    const now: Stance = { ...steady, aside: steady.aside + rock.aside, up: steady.up + rock.up, lean: steady.lean + rock.lean };
    const middle = middleOf(now, over);
    const tall = over.him * now.size;
    const dx = middle.x - over.home.x;
    const dy = middle.y - (over.home.y - MIDDLE * over.him);
    figure.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${now.lean.toFixed(2)}deg) scale(${now.size.toFixed(4)})`;
    // It goes with him but does not rock, so it can be read.
    const said = saidIn(steady, over);
    balloon.style.translate = `${said.x.toFixed(1)}px ${said.y.toFixed(1)}px`;
    for (const { style } of ground) {
      style.translate = `0 ${(now.sunk * SINKS * over.him).toFixed(1)}px`;
      style.scale = (1 - now.sunk * PLANET_SHRINKS).toFixed(4);
    }
    crew.hold(now.held <= 0 ? null : { feet: solesOf(now, over), tall, hand: now.hand, held: now.held, flowed, lap: hand.lap });
  };

  /** Whatever was happening to him stops where it is. */
  const calmDown = (): void => {
    gesture?.kill();
    gesture = null;
    gsap.killTweensOf([swayed, hand]);
    hand.lap = 0;
    hand.flow = 1;
  };

  /** Something happens to him, from wherever the last thing left him. It has to end in nothing, unless it lasts for the whole line. */
  const act = (): gsap.core.Timeline => {
    calmDown();
    gesture = gsap.timeline();
    return gesture;
  };

  /** His eyes, on the way. */
  let glancedAt = -Infinity;
  const glance = (to: ReturnType<typeof lookAt>, seconds: number): void => {
    const him = crew.him();
    if (him === null || to === null || Math.abs(seconds - glancedAt) < GLANCE_SECONDS) return;
    glancedAt = seconds;
    if (to === 'us') {
      him.lookAtViewer();
      return;
    }
    const over = (screen ??= crew.measure());
    const box = stage.getBoundingClientRect();
    const at = to === 'heart' ? over.heart : to === 'soles' ? solesOf(stanceNow(), over) : { x: to.x * box.width, y: to.y * box.height };
    him.lookAtClient(box.left + at.x, box.top + at.y, GLANCE_SECONDS * 2);
  };

  const kick = (blow: Kick): void => {
    crew.him()?.kick(blow);
  };

  return {
    belong(next, left) {
      calmDown();
      room = left;
      if (next !== place) {
        place = next;
        crew.entered(next);
      }
      if (crew.isStill()) {
        gsap.killTweensOf(pose);
        Object.assign(pose, GROUND);
        paint();
        return;
      }
      crew.blow(PLACES[next].wind, 0);
      gsap.to(swayed, { ...NOTHING, duration: SETTLES_SECONDS, ease: 'power2.inOut' });
      gsap.to(pose, { ...restIn(next), duration: SETTLES_SECONDS, ease: 'power2.inOut', overwrite: true });
    },
    fit(left) {
      room = left;
      if (isTravelling || crew.isStill()) return;
      gsap.to(pose, { up: restIn(place).up, duration: SETTLES_SECONDS, ease: 'power2.inOut', overwrite: 'auto' });
    },
    wayTo(next) {
      const leg = legTo(next);
      if (leg === null || next === place) return null;
      const before = place;
      const from = stanceNow();
      calmDown();
      gsap.killTweensOf(pose);
      Object.assign(swayed, NOTHING);
      glancedAt = -Infinity;
      room = ALL_OF_IT;
      const to = restIn(next);
      const { sky } = leg;
      isTravelling = true;
      stage.dataset['ride'] = 'leg';
      return {
        seconds: leg.seconds,
        blows: leg.blows,
        paint(seconds) {
          Object.assign(pose, stanceAt(leg, from, to, seconds));
          hand.lap = lapAt(leg, seconds);
          glance(lookAt(leg, seconds), seconds);
          crew.blow(windAt(leg, PLACES[before].wind, PLACES[next].wind, seconds), whirlingAt(leg, seconds));
          const spread = spreadOf(leg, seconds);
          const over = (screen ??= crew.measure());
          const isThere = spread >= 1 || (sky === null && seconds > leg.seconds / 2);
          crew.tint(
            sky === null || spread <= 0 || isThere
              ? null
              : { from: sky.from === 'heart' ? over.heart : { x: sky.from.x * stage.clientWidth, y: sky.from.y * stage.clientHeight }, ink: PLACES[next].sky, edge: sky.edge, spread }
          );
          const here = isThere ? next : before;
          if (here !== place) {
            place = here;
            crew.entered(here);
          }
        },
        relay() {
          screen = null;
        },
        end() {
          isTravelling = false;
          crew.tint(null);
          // The colour of the page has to be the new one before it may change slowly again, or the old one would show.
          void getComputedStyle(stage).backgroundColor;
          delete stage.dataset['ride'];
        }
      };
    },
    relay() {
      screen = null;
    },
    offset() {
      const over = (screen ??= crew.measure());
      return { rest: saidIn(crew.isStill() ? GROUND : restIn(place), over), now: saidIn(stanceNow(), over) };
    },
    lap() {
      kick({ rot: -40, head: 110, armFar: -150, armNear: 110, cap: 110 });
      act()
        .fromTo(hand, { lap: 0 }, { lap: 1, duration: LAP_SECONDS, ease: 'sine.inOut' }, 0)
        .to(swayed, { ...NOTHING, up: 0.13, lean: -6, duration: LAP_SECONDS * 0.5, ease: 'sine.inOut' }, 0)
        .to(swayed, { ...NOTHING, duration: LAP_SECONDS * 0.6, ease: 'sine.inOut' }, LAP_SECONDS * 0.5);
    },
    drop() {
      act()
        .to(swayed, { held: -1, duration: 0.18, ease: 'power1.in' }, 0)
        .call(() => kick({ sq: -3, rot: 60, head: -200, armFar: -320, armNear: 300, cap: 260 }), [], 0.22)
        .to(swayed, { up: -0.42, lean: 11, duration: 0.5, ease: 'power2.in' }, 0.22)
        .to(swayed, { held: 0.3, duration: 0.3, ease: 'power2.out' }, 0.55)
        .call(() => kick({ sq: 4.6, head: 210, armFar: 200, armNear: -160, cap: -220 }), [], 0.74)
        .to(swayed, { ...NOTHING, duration: 1.5, ease: 'elastic.out(1, .62)' }, 0.86);
    },
    run() {
      act()
        .to(hand, { flow: 5.5, duration: 0.7, ease: 'power2.in' }, 0)
        .to(swayed, { ...NOTHING, lean: -9, held: 1, duration: 0.7, ease: 'power2.inOut' }, 0);
    },
    leaveAlone() {
      act().to(swayed, { ...NOTHING, held: -1, up: -0.08, size: -0.08, duration: 2.6, ease: 'sine.inOut' });
    },
    hop() {
      if (PLACES[place].stance.held === 0) {
        crew.him()?.hop(26);
        return;
      }
      act()
        .to(swayed, { ...NOTHING, up: -0.07, duration: 0.2, ease: 'power2.out' })
        .call(() => kick({ sq: -2.6, armFar: -260, armNear: 220, cap: 190 }))
        .to(swayed, { up: 0.24, duration: 0.42, ease: 'power2.out' })
        .to(swayed, { up: 0, duration: 0.36, ease: 'power2.in' })
        .call(() => kick({ sq: 3.6, head: 160, armFar: 150, cap: -170 }))
        .to(swayed, { up: 0.1, duration: 0.26, ease: 'power2.out' })
        .to(swayed, { up: 0, duration: 0.28, ease: 'power2.in' });
    },
    gust(side, strength) {
      if (PLACES[place].stance.held === 0) return;
      const blow = side * strength;
      kick({ rot: blow * 95, skew: blow * 26, head: blow * 150, armFar: blow * 150, armNear: blow * 130, cap: blow * -170 });
      act()
        .to(swayed, { ...NOTHING, aside: blow * 0.17, lean: blow * 12, duration: 0.45, ease: 'power2.out' })
        .to(swayed, { ...NOTHING, duration: 1.5, ease: 'sine.inOut' });
    },
    step(time, deltaMs) {
      const dt = Math.min(MAX_STEP, deltaMs / 1000);
      clock = time;
      flowed += dt * FLOW * hand.flow;
      // The last ride moves him itself.
      if (stage.dataset['ride'] === undefined || isTravelling) paint();
    }
  };
}
