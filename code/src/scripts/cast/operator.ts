// Brings one static rig from Operator.astro to life. Four owners, four groups, per the guide:
//   life     GSAP loops on op-upper and the eyes. Paused offscreen and when Press stops.
//   touch    springs written to op-all and the r-* groups on one shared ticker that sleeps when idle.
//   reaction GSAP timelines on the g-* groups and the face. Killed and followed by alReposo().
//   gag      other modules call the handle: kick, lookAtClient, hold, alReposo.

import { gsap, isPressRunning, onPress } from '../core/motion';
import { cue } from '../core/cue';
import { el } from '../core/dom';
import { advance, clamp, isSettled, landOnTarget, spring, type Rig, type Spring } from './springs';
import { castLoop } from './loop';
import { createHeat, HEAT_PER_POKE, MAX_HEAT, type Mood } from './heat';
import { impacto, impulseAt, isGustCalm, onImpact, stepGust } from './impact';

export type Pose = 'default' | 'juggle' | 'asleep' | 'small' | 'pointing';
export type Zone = 'head' | 'thermos' | 'gourd' | 'body';

export interface OperatorOptions {
  /** prefers-reduced-motion: no loops and no travel. Touch still answers, instantly. */
  readonly still: boolean;
  /** Only a fine pointer gets gaze. A finger has no hover to look at. */
  readonly fine: boolean;
}

export interface Kick {
  readonly sq?: number;
  readonly rot?: number;
  readonly skew?: number;
  readonly head?: number;
  readonly armFar?: number;
  readonly armNear?: number;
  readonly cap?: number;
}

export interface OperatorHandle {
  readonly root: HTMLElement;
  readonly pose: Pose;
  /** A poke at this zone, or at a random spot when none is given. */
  poke(zone?: Zone): void;
  /** Adds velocity to named springs. Scripted gags use it to hit him without a pointer. */
  kick(kick: Kick): void;
  /** Where a named point on him is on screen right now, or null when this pose does not have it. */
  anchorPoint(name: string): DOMPoint | null;
  /** Where a point in rig units lands on screen, ignoring his current lean. For fixed axes. */
  localToClient(x: number, y: number): DOMPoint | null;
  lookAtClient(clientX: number, clientY: number, seconds?: number): void;
  lookAtViewer(seconds?: number): void;
  blink(): void;
  shutEyes(shutSeconds: number, openSeconds: number): void;
  /** Suspends life gestures and gaze while a gag directs him. Returns the release. */
  hold(): () => void;
  /** Kills any reaction and takes every part back to its pose. */
  alReposo(): void;
  /** Called on every frame his springs move. Returns the unsubscribe. */
  onMotion(listener: () => void): () => void;
  /** A hop on the rig's own layer, landing through impacto. */
  hop(height: number): void;
  /** Something holds him up this high for this long, and lets go. His shadow stays on the ground. */
  float(height: number, seconds: number): void;
  dispose(): void;
}

const isZone = (value: string | undefined): value is Zone =>
  value === 'head' || value === 'thermos' || value === 'gourd' || value === 'body';

const isPose = (value: string | undefined): value is Pose =>
  value === 'default' || value === 'juggle' || value === 'asleep' || value === 'small' || value === 'pointing';

// What he prints when touched. The body says nothing: he only reacts to what he is holding or wearing.
const WORD: Readonly<Record<Zone, string | null>> = { head: 'ok', thermos: 'hot', gourd: 'careful', body: null };

// Spring rates from the recipe. The body is underdamped on purpose: that is the jelly.
const RATES = {
  sq: [260, 11],
  rot: [130, 10],
  skew: [200, 10],
  head: [170, 9],
  arm: [170, 12],
  cap: [90, 5],
  gourd: [120, 8],
  drag: [55, 12]
} as const;

const LIMIT = { sq: 0.3, rot: 28, skew: 20, head: 32, arm: 40, sqVelocity: 6.5, rotVelocity: 420, headVelocity: 700 } as const;

// Joints in rig units, origin at the feet.
const PIVOT = {
  head: '-2 -168',
  armFar: '-36 -162',
  armNear: '24 -166',
  cap: '70 -150',
  gourd: '-85 -139',
  waist: '0 -60'
} as const;

const GAZE = { maxX: 7, maxY: 5, reachPx: 240, farEye: 0.75, ease: 0.25 } as const;
const BLINK_SECONDS = [2, 6] as const;
const SIP_SECONDS = [9, 14] as const;
const LIFE_START_SECONDS = 0.1;
/** How long he takes to come down from wherever something let go of him. */
export const FALL_SECONDS = 0.22;
const DRAG_START_UNITS = 12;
const DRAG = { maxX: 150, maxLift: 190, lean: 0.14, maxLean: 24, gravity: 2400, follow: 14, dustSpeed: 260 } as const;
const MAX_FX_NODES = 14;
// Stopping the press lets whatever is still ringing die in this long, instead of the seconds a spring takes to settle.
const BRAKE_MS = 450;
const BRAKE_RATE = 10;

const fixed = (value: number, digits = 2): string => value.toFixed(digits);
const rand = gsap.utils.random;

export function attachOperator(root: HTMLElement, options: OperatorOptions): OperatorHandle {
  const poseName = root.dataset['pose'];
  const pose: Pose = isPose(poseName) ? poseName : 'default';
  const instance = root.dataset['operator'] ?? 'unknown';

  const svg = root.querySelector('.op-svg');
  if (!(svg instanceof SVGSVGElement)) throw new Error(`Operator "${instance}" has no .op-svg`);

  const group = (selector: string): SVGGElement | null => {
    const found = svg.querySelector(selector);
    return found instanceof SVGGElement ? found : null;
  };
  const required = (selector: string): SVGGElement => {
    const found = group(selector);
    if (found === null) throw new Error(`Operator "${instance}" has no ${selector}`);
    return found;
  };

  const poseGroup = required('.op-pose');
  const rig = required('.op-rig');
  const all = required('.op-all');
  const upper = required('.op-upper');
  const shadow = required('.op-shadow');
  const dust = required('.op-dust');
  const fx = required('.op-fx');
  const rHead = group('.r-head');
  const gHead = group('.g-head');
  const rArmFar = group('.r-armFar');
  const gArmFar = group('.g-armFar');
  const rArmNear = group('.r-armNear');
  const rThermos = group('.r-thermos');
  const rCap = group('.r-cap');
  const rGourd = group('.r-gourd');

  const eyes = Array.from(svg.querySelectorAll('.eye'));
  const pupilNear = group('.pupil-near');
  const pupilFar = group('.pupil-far');
  const browNear = svg.querySelector('.brow-near');
  const browFar = svg.querySelector('.brow-far');
  const mouth = svg.querySelector('.mouth');
  const button = root.querySelector('.op-btn');

  const anchors = new Map<string, SVGCircleElement>();
  for (const node of svg.querySelectorAll('.op-anchor')) {
    if (node instanceof SVGCircleElement && node.dataset['anchor'] !== undefined) anchors.set(node.dataset['anchor'], node);
  }

  const canSip = pose === 'default' || pose === 'small';
  const sleeps = pose === 'asleep';
  // The Parts figure is wired to leader lines, and a sip would pull one of them off its part.
  const sips = canSip && instance !== 'parts' && !options.still;

  // ---------- Springs ----------

  const r = {
    sq: spring(...RATES.sq),
    rot: spring(...RATES.rot),
    skew: spring(...RATES.skew),
    head: spring(...RATES.head),
    armFar: spring(...RATES.arm),
    armNear: spring(...RATES.arm),
    cap: spring(...RATES.cap),
    gourd: spring(...RATES.gourd),
    x: spring(...RATES.drag)
  };
  const springs: readonly Spring[] = Object.values(r);

  let altitude = 0;
  let fallSpeed = 0;
  let dragLift = 0;
  let dragging = false;
  let gustSide = 1;
  let inView = false;
  let disposed = false;
  let brakeEndsAt = 0;
  const motionListeners = new Set<() => void>();
  const notifyMotion = (): void => {
    for (const listener of motionListeners) listener();
  };

  const render = (gustLevel: number): void => {
    const sq = clamp(r.sq.x, -LIMIT.sq, LIMIT.sq);
    const lean = clamp(r.rot.x, -LIMIT.rot, LIMIT.rot) + gustLevel * gustSide * 5;
    const skew = clamp(r.skew.x, -LIMIT.skew, LIMIT.skew);
    all.setAttribute(
      'transform',
      `translate(${fixed(r.x.x)} ${fixed(-altitude)}) rotate(${fixed(lean)}) skewX(${fixed(skew)}) scale(${fixed(1 + sq * 0.82, 4)} ${fixed(1 - sq, 4)})`
    );
    const shadowScale = clamp(1 - altitude / 640, 0.35, 1);
    shadow.setAttribute('transform', `translate(${fixed(r.x.x)} 0) scale(${fixed(shadowScale, 3)})`);
    rHead?.setAttribute('transform', `rotate(${fixed(clamp(r.head.x, -LIMIT.head, LIMIT.head))} ${PIVOT.head})`);
    rArmFar?.setAttribute('transform', `rotate(${fixed(clamp(r.armFar.x, -LIMIT.arm, LIMIT.arm))} ${PIVOT.armFar})`);
    rArmNear?.setAttribute('transform', `rotate(${fixed(clamp(r.armNear.x, -LIMIT.arm, LIMIT.arm))} ${PIVOT.armNear})`);
    // Tucked under that arm, so it swings on the arm's own joint and the hand stays on it.
    rThermos?.setAttribute('transform', `rotate(${fixed(clamp(r.armNear.x, -LIMIT.arm, LIMIT.arm))} ${PIVOT.armNear})`);
    rCap?.setAttribute('transform', `rotate(${fixed(r.cap.x)} ${PIVOT.cap})`);
    rGourd?.setAttribute('transform', `rotate(${fixed(r.gourd.x)} ${PIVOT.gourd})`);
  };

  const tick: Rig['tick'] = (dt, nowMs) => {
    const gustLevel = stepGust(nowMs, dt);
    // Soft parts follow the body's velocity, not its position, so they arrive late and keep going.
    r.head.t = clamp(-r.rot.x * 0.35, -14, 14);
    r.cap.t = clamp(-r.rot.v * 0.16 - r.sq.v * 3, -38, 38);
    r.gourd.t = clamp(-r.armFar.v * 0.05, -16, 16);
    advance(springs, dt);
    const braking = brakeEndsAt > 0;
    const brakeLeft = braking ? clamp((brakeEndsAt - nowMs) / BRAKE_MS, 0, 1) : 1;
    if (braking) {
      const keep = Math.exp(-BRAKE_RATE * dt);
      for (const s of springs) {
        s.x = s.t + (s.x - s.t) * keep;
        s.v *= keep;
      }
      if (brakeLeft === 0) {
        brakeEndsAt = 0;
        landOnTarget(springs);
      }
    }

    if (dragging) {
      altitude += (dragLift - altitude) * Math.min(1, dt * DRAG.follow);
    } else if (altitude > 0) {
      fallSpeed -= DRAG.gravity * Math.min(dt, 0.034);
      altitude += fallSpeed * Math.min(dt, 0.034);
      r.sq.t = -clamp(Math.abs(fallSpeed) / 9000, 0, 0.12);
      if (altitude <= 0) land(Math.abs(fallSpeed));
    }

    const brakeDone = braking && brakeLeft === 0;
    const moving = dragging || altitude > 0 || !isSettled(springs) || (!isGustCalm() && !brakeDone);
    if (!moving) landOnTarget(springs);
    render(moving ? gustLevel * brakeLeft : 0);
    notifyMotion();
    return moving;
  };
  const motor: Rig = { tick };

  const wake = (): void => {
    if (inView && !options.still && !disposed) castLoop.wake(motor);
  };

  const land = (speed: number): void => {
    altitude = 0;
    fallSpeed = 0;
    r.sq.t = 0;
    r.sq.v = Math.min(r.sq.v + speed / 115, 9);
    if (speed < DRAG.dustSpeed) return;
    const feet = localToClient(r.x.x, 0);
    if (feet !== null) impacto(feet.x, feet.y, 0.8);
    raiseDust();
    cue('thud', 0.6);
  };

  const kick = (blow: Kick): void => {
    if (options.still) return;
    // A blow after the stop is somebody touching him, and that still gets a full answer.
    brakeEndsAt = 0;
    r.sq.v = Math.min(r.sq.v + (blow.sq ?? 0), LIMIT.sqVelocity);
    r.rot.v = clamp(r.rot.v + (blow.rot ?? 0), -LIMIT.rotVelocity, LIMIT.rotVelocity);
    r.skew.v += blow.skew ?? 0;
    r.head.v = clamp(r.head.v + (blow.head ?? 0), -LIMIT.headVelocity, LIMIT.headVelocity);
    r.armFar.v += blow.armFar ?? 0;
    r.armNear.v += blow.armNear ?? 0;
    r.cap.v += blow.cap ?? 0;
    wake();
  };

  // ---------- Coordinates ----------

  const clientToLocal = (clientX: number, clientY: number): DOMPoint | null => {
    const matrix = poseGroup.getScreenCTM();
    if (matrix === null) return null;
    return new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse());
  };
  const localToClient = (x: number, y: number): DOMPoint | null => {
    const matrix = poseGroup.getScreenCTM();
    if (matrix === null) return null;
    return new DOMPoint(x, y).matrixTransform(matrix);
  };
  const anchorPoint = (name: string): DOMPoint | null => {
    const anchor = anchors.get(name);
    const matrix = anchor?.getScreenCTM();
    if (anchor === undefined || matrix === null || matrix === undefined) return null;
    return new DOMPoint(anchor.cx.baseVal.value, anchor.cy.baseVal.value).matrixTransform(matrix);
  };
  const unitsToPixels = (): number => poseGroup.getScreenCTM()?.a ?? 1;

  // ---------- Life ----------

  let holds = 0;
  let reaction: gsap.core.Timeline | null = null;
  let breath: gsap.core.Tween | null = null;
  let blinkCall: gsap.core.Tween | null = null;
  let sipCall: gsap.core.Tween | null = null;
  let sip: gsap.core.Timeline | null = null;
  let moodCall: gsap.core.Tween | null = null;

  const busy = (): boolean => holds > 0 || (reaction?.isActive() ?? false) || (sip?.isActive() ?? false) || dragging;
  const lifeShouldRun = (): boolean => inView && isPressRunning();

  const blink = (): void => {
    if (eyes.length === 0 || options.still) return;
    gsap
      .timeline()
      .to(eyes, { scaleY: 0.06, duration: 0.05, ease: 'power1.in' })
      .to(eyes, { scaleY: 1, duration: 0.08, ease: 'power1.out' }, '+=0.04');
  };

  const scheduleBlink = (): void => {
    blinkCall = gsap.delayedCall(rand(...BLINK_SECONDS), () => {
      if (!busy()) blink();
      scheduleBlink();
    });
    blinkCall.paused(!lifeShouldRun());
  };

  const playSip = (): void => {
    if (gArmFar === null || gHead === null) return;
    sip = gsap
      .timeline({ defaults: { overwrite: 'auto' } })
      .to(gArmFar, { x: 15, y: -6, duration: 0.38, ease: 'back.out(1.4)' }, 0)
      .to(gHead, { rotation: -5, duration: 0.3, ease: 'power2.inOut' }, 0.12)
      .to(eyes, { scaleY: 0.5, duration: 0.14 }, 0.26)
      .to(pupilTargets(), { x: 0, y: 0, duration: 0.14 }, 0.26)
      .to(eyes, { scaleY: 1, duration: 0.14 }, 1.32)
      .to(gHead, { rotation: 0, duration: 0.42, ease: 'power2.inOut' }, 1.3)
      .to(gArmFar, { x: 0, y: 0, duration: 0.4, ease: 'power2.inOut' }, 1.4);
  };

  const scheduleSip = (): void => {
    sipCall = gsap.delayedCall(rand(...SIP_SECONDS), () => {
      if (!busy()) playSip();
      scheduleSip();
    });
    sipCall.paused(!lifeShouldRun());
  };

  const setLifeRunning = (): void => {
    const running = lifeShouldRun();
    breath?.paused(!running);
    blinkCall?.paused(!running);
    sipCall?.paused(!running);
  };

  const startLife = (): void => {
    if (options.still) return;
    // Slower when he is asleep: nothing else about that pose moves, so the breath is the whole show.
    const breathSeconds = sleeps ? 1.9 : 1.1;
    breath = gsap.to(upper, {
      scaleY: sleeps ? 1.028 : 1.018,
      scaleX: sleeps ? 0.99 : 0.994,
      svgOrigin: PIVOT.waist,
      duration: breathSeconds,
      delay: LIFE_START_SECONDS,
      ease: 'sine.inOut',
      repeat: -1,
      yoyo: true,
      paused: !lifeShouldRun()
    });
    if (!sleeps) scheduleBlink();
    if (sips) scheduleSip();
  };

  // ---------- Gaze ----------

  const pupilTargets = (): Element[] => [pupilNear, pupilFar].filter((pupil) => pupil !== null);

  const movePupils = (x: number, y: number, seconds: number): void => {
    if (pupilNear === null || pupilFar === null) return;
    if (options.still) {
      gsap.set(pupilNear, { x, y });
      gsap.set(pupilFar, { x: x * GAZE.farEye, y: y * GAZE.farEye });
      return;
    }
    gsap.to(pupilNear, { x, y, duration: seconds, overwrite: 'auto' });
    gsap.to(pupilFar, { x: x * GAZE.farEye, y: y * GAZE.farEye, duration: seconds, overwrite: 'auto' });
  };

  const pupilOffsetToward = (clientX: number, clientY: number): readonly [number, number] => {
    const head = anchorPoint('mouth') ?? localToClient(0, -220);
    if (head === null) return [0, 0];
    const dx = clientX - head.x;
    const dy = clientY - (head.y - 40 * unitsToPixels());
    const distance = Math.hypot(dx, dy);
    if (distance < 1) return [0, 0];
    const strength = Math.min(distance, GAZE.reachPx) / GAZE.reachPx;
    return [(dx / distance) * strength * GAZE.maxX, (dy / distance) * strength * GAZE.maxY];
  };

  const lookAtClient = (clientX: number, clientY: number, seconds = 0.12): void => {
    const [x, y] = pupilOffsetToward(clientX, clientY);
    movePupils(x, y, seconds);
  };

  // A focused control owns attention, so he stops following the mouse. Clicking a key leaves it
  // focused but not :focus-visible, and that should not freeze his eyes until the next tab press.
  const controlHasFocus = (): boolean => {
    const active = document.activeElement;
    return active !== null && active !== document.body && active.matches(':focus-visible');
  };

  const onPointerMove = (event: PointerEvent): void => {
    if (!inView || busy() || sleeps) return;
    if (controlHasFocus()) {
      movePupils(0, 0, GAZE.ease);
      return;
    }
    lookAtClient(event.clientX, event.clientY, GAZE.ease);
  };

  // ---------- Touch ----------

  const heat = createHeat();
  let turned = false;

  const setTurned = (next: boolean): void => {
    turned = next;
    if (next) root.dataset['turned'] = 'true';
    else delete root.dataset['turned'];
  };

  const turn = (next: boolean): void => {
    if (next === turned) return;
    if (options.still) {
      setTurned(next);
      notifyMotion();
      return;
    }
    // Told on complete because no spring moves here, and whatever is wired to him must catch the new side.
    gsap
      .timeline({ defaults: { overwrite: 'auto' }, onComplete: notifyMotion })
      .to(rig, { scaleX: 0.12, svgOrigin: '0 0', duration: 0.1, ease: 'power2.in' })
      .call(() => setTurned(next))
      .to(rig, { scaleX: 1, svgOrigin: '0 0', duration: 0.18, ease: 'back.out(2)' });
  };

  const paintMood = (): void => {
    const now = performance.now();
    const mood: Mood = heat.mood(now);
    const frowning = mood !== 'calm';
    const apply = options.still ? gsap.set : gsap.to;
    const timing = options.still ? {} : { duration: 0.14, overwrite: 'auto' as const };
    if (browNear !== null) apply(browNear, { rotation: frowning ? -10 : 0, y: frowning ? 4 : 0, ...timing });
    if (browFar !== null) apply(browFar, { rotation: frowning ? 10 : 0, y: frowning ? 4 : 0, ...timing });
    if (mouth !== null) apply(mouth, { rotation: frowning ? 5 : 0, ...timing });
    turn(mood === 'turned');
    moodCall?.kill();
    const wait = heat.secondsToNextMood(now);
    moodCall = wait === null ? null : gsap.delayedCall(wait, paintMood);
  };

  // He prints the word at the touch, big enough to read at any figure size.
  const printWord = (word: string, x: number, y: number): void => {
    if (fx.childElementCount >= MAX_FX_NODES) return;
    const scale = unitsToPixels();
    const fontUnits = Math.max(19, 15 / scale);
    const label = el(fx, 'text', { class: 'op-word', x: fixed(x), y: fixed(y) });
    label.style.fontSize = `${fixed(fontUnits)}px`;
    label.style.strokeWidth = `${fixed(fontUnits * 0.28)}px`;
    label.textContent = word;
    if (options.still) {
      gsap.delayedCall(1.2, () => label.remove());
      return;
    }
    gsap.fromTo(label, { y: 0, scale: 0.5, transformOrigin: '50% 100%' }, { y: -30, scale: 1, duration: 0.3, ease: 'back.out(2.2)' });
    gsap.to(label, { scale: 0, duration: 0.12, delay: 0.62, ease: 'power2.in', onComplete: () => label.remove() });
  };

  const raiseDust = (): void => {
    if (dust.childElementCount >= MAX_FX_NODES) return;
    const footX = r.x.x;
    for (let i = 0; i < 8; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const puff = el(dust, 'circle', {
        class: 'ink-paper',
        cx: fixed(footX + side * rand(10, 54)),
        cy: fixed(rand(-6, 4)),
        r: fixed(rand(4, 9)),
        stroke: 'var(--over)',
        'stroke-width': 2
      });
      const seconds = rand(0.42, 0.66);
      gsap.fromTo(
        puff,
        { scale: 0.3, x: 0, y: 0, transformOrigin: '50% 50%' },
        { scale: 1.5, x: side * rand(20, 58), y: rand(-34, -10), duration: seconds, ease: 'power2.out' }
      );
      // Shrinks away rather than fading: this page has no alpha, only ink.
      gsap.to(puff, { scale: 0, duration: 0.16, delay: seconds, ease: 'power2.in', onComplete: () => puff.remove() });
    }
  };

  const restFace = (seconds: number): void => {
    const timing = { duration: seconds, ease: 'power2.inOut', overwrite: 'auto' as const };
    if (eyes.length > 0) gsap.to(eyes, { scaleY: 1, ...timing });
    if (gHead !== null) gsap.to(gHead, { rotation: 0, ...timing });
    if (gArmFar !== null) gsap.to(gArmFar, { x: 0, y: 0, ...timing });
    const browsOnly = [browNear, browFar].filter((brow) => brow !== null);
    if (browsOnly.length > 0 && heat.mood(performance.now()) === 'calm') {
      gsap.to(browsOnly, { rotation: 0, y: 0, ...timing });
    }
    movePupils(0, 0, seconds);
  };

  const alReposo = (): void => {
    reaction?.kill();
    reaction = null;
    sip?.kill();
    sip = null;
    dragging = false;
    delete root.dataset['grabbing'];
    r.x.t = 0;
    r.rot.t = 0;
    r.sq.t = 0;
    if (options.still) {
      gsap.set([...eyes, ...pupilTargets()], { clearProps: 'transform' });
      return;
    }
    gsap.to(rig, { y: 0, scaleX: 1, svgOrigin: '0 0', duration: 0.22, ease: 'power2.inOut', overwrite: 'auto' });
    restFace(0.22);
    // Whatever was in the air keeps falling, it never stays hanging.
    if (altitude > 0) fallSpeed = Math.min(fallSpeed, 0);
    wake();
  };

  const reactTo = (zone: Zone): void => {
    if (turned || sleeps || options.still) return;
    reaction?.kill();
    sip?.kill();
    restFace(0.08);
    const glance: Readonly<Record<Zone, readonly [number, number]>> = {
      head: [0, -GAZE.maxY],
      thermos: [GAZE.maxX, GAZE.maxY],
      gourd: [-GAZE.maxX, GAZE.maxY],
      body: [0, GAZE.maxY]
    };
    const [lookX, lookY] = glance[zone];
    reaction = gsap
      .timeline({ defaults: { overwrite: 'auto' } })
      .to(eyes, { scaleY: 0.1, duration: 0.05 }, 0)
      .to(eyes, { scaleY: 1, duration: 0.12 }, 0.22)
      .call(() => movePupils(lookX, lookY, 0.1), [], 0.22)
      .call(() => movePupils(0, 0, 0.25), [], 0.85)
      .set({}, {}, 1.1);
  };

  const pokeAt = (zone: Zone, localX: number, localY: number, clientX: number, clientY: number): void => {
    const now = performance.now();
    const word = turned ? null : WORD[zone];
    const level = heat.poke(now);
    cue('poke', (level - HEAT_PER_POKE) / (MAX_HEAT - HEAT_PER_POKE));
    if (word !== null) {
      printWord(word, clamp(localX, -92, 92), Math.max(localY - 8, -300));
    }
    paintMood();
    if (options.still) return;

    // Through the one function for blows, so a poke shakes anything else nearby too.
    impacto(clientX, clientY, 0.55);
    const side = clamp(localX / 140, -1, 1);
    kick({
      sq: localY < -200 ? 5 : 3.5,
      skew: side * -40,
      head: side * 170,
      armFar: rand(-180, 180) + (zone === 'gourd' ? -160 : 0),
      armNear: rand(-180, 180),
      cap: zone === 'thermos' ? -260 : rand(-60, 60)
    });
    reactTo(zone);
  };

  const pokeLocal = (zone: Zone, x: number, y: number): void => {
    const client = localToClient(x, y);
    pokeAt(zone, x, y, client?.x ?? 0, client?.y ?? 0);
  };

  const poke = (zone?: Zone): void => {
    const picked: Zone = zone ?? gsap.utils.random(rGourd === null ? (['head', 'body', 'thermos'] as const) : (['head', 'body', 'thermos', 'gourd'] as const));
    const spot: Readonly<Record<Zone, readonly [number, number]>> = {
      head: [rand(-40, 40), -270],
      thermos: [72, -120],
      gourd: [-86, -110],
      body: [rand(-30, 30), -110]
    };
    const [x, y] = spot[picked];
    pokeLocal(picked, x, y);
  };

  const onImpactHere = (clientX: number, clientY: number, force: number): void => {
    if (!inView || options.still) return;
    const local = clientToLocal(clientX, clientY);
    if (local === null) return;
    const blow = impulseAt(local.x, local.y, force);
    gustSide = local.x <= 0 ? 1 : -1;
    kick({
      rot: blow.rot,
      skew: blow.skew,
      sq: blow.sq,
      head: blow.head,
      armFar: rand(-1, 1) * blow.arms,
      armNear: rand(-1, 1) * blow.arms
    });
  };

  // ---------- Grab, drag, drop ----------

  let grab: { readonly id: number; readonly x0: number; readonly y0: number } | null = null;

  // Chromium and Safari ignore touch-action on SVG shapes, so without this the browser claims the gesture
  // as a scroll and cancels the pointer before the drag can start. Only his own shapes reach this listener,
  // because the svg itself lets everything through, so a swipe beside him still scrolls the page.
  const onTouchStart = (event: TouchEvent): void => {
    if (options.still) return;
    if (event.target instanceof SVGGeometryElement && isZone(event.target.dataset['zone'])) event.preventDefault();
  };

  const onPointerDown = (event: PointerEvent): void => {
    if (event.button !== 0 || !(event.target instanceof SVGGeometryElement)) return;
    const zone = event.target.dataset['zone'];
    if (!isZone(zone)) return;
    const local = clientToLocal(event.clientX, event.clientY);
    if (local === null) return;
    pokeAt(zone, local.x, local.y, event.clientX, event.clientY);
    if (options.still) return;
    grab = { id: event.pointerId, x0: local.x, y0: local.y };
    addEventListener('pointermove', onDragMove);
    addEventListener('pointerup', onDragEnd);
    addEventListener('pointercancel', onDragEnd);
    capture(event.pointerId);
  };

  const capture = (pointerId: number): void => {
    try {
      svg.setPointerCapture(pointerId);
    } catch (failure) {
      // A pointer that stopped existing cannot be captured. The window listeners still end the drag.
      console.debug('Operator could not capture the pointer', failure);
    }
  };

  const onDragMove = (event: PointerEvent): void => {
    if (grab === null || event.pointerId !== grab.id) return;
    // The galaxy has him now (index.astro, data-ride), so whoever was holding him lets go.
    if (root.closest('[data-ride]') !== null) {
      onDragEnd(event);
      return;
    }
    const local = clientToLocal(event.clientX, event.clientY);
    if (local === null) return;
    const dx = local.x - grab.x0;
    const dy = local.y - grab.y0;
    const distance = Math.hypot(dx, dy);
    if (!dragging && distance > DRAG_START_UNITS) {
      dragging = true;
      fallSpeed = 0;
      root.dataset['grabbing'] = 'true';
      reaction?.kill();
      sip?.kill();
      restFace(0.1);
    }
    if (!dragging) return;
    r.x.t = clamp(dx * 0.8, -DRAG.maxX, DRAG.maxX);
    r.rot.t = clamp(dx * DRAG.lean, -DRAG.maxLean, DRAG.maxLean);
    r.sq.t = -clamp(distance / 900, 0, 0.2);
    dragLift = clamp(-dy * 0.8, 0, DRAG.maxLift);
    wake();
  };

  const onDragEnd = (event: PointerEvent): void => {
    if (grab === null || event.pointerId !== grab.id) return;
    grab = null;
    removeEventListener('pointermove', onDragMove);
    removeEventListener('pointerup', onDragEnd);
    removeEventListener('pointercancel', onDragEnd);
    if (!dragging) return;
    dragging = false;
    delete root.dataset['grabbing'];
    r.x.t = 0;
    r.rot.t = 0;
    r.sq.t = 0;
    r.sq.v = Math.min(r.sq.v + 3, LIMIT.sqVelocity);
    fallSpeed = 0;
    wake();
  };

  const onSelectStart = (event: Event): void => {
    if (grab !== null) event.preventDefault();
  };

  const onButtonClick = (): void => poke();

  // ---------- Wiring ----------

  const stopListeningImpact = onImpact(onImpactHere);
  const stopListeningPress = onPress((running) => {
    setLifeRunning();
    if (!running && !dragging) brakeEndsAt = performance.now() + BRAKE_MS;
  });

  const viewObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) inView = entry.isIntersecting;
    setLifeRunning();
    if (inView) wake();
    else castLoop.sleep(motor);
  });
  viewObserver.observe(root);

  svg.addEventListener('pointerdown', onPointerDown);
  svg.addEventListener('touchstart', onTouchStart, { passive: false });
  document.addEventListener('selectstart', onSelectStart);
  button?.addEventListener('click', onButtonClick);
  if (options.fine && !options.still && !sleeps) addEventListener('pointermove', onPointerMove, { passive: true });

  gsap.set(eyes, { transformOrigin: '50% 50%' });
  if (gHead !== null) gsap.set(gHead, { svgOrigin: PIVOT.head });
  // Set once with smoothing off: GSAP's origin smoothing leaves a sub pixel offset behind otherwise, and a
  // brow that has frowned must land exactly where it started.
  if (browNear !== null) gsap.set(browNear, { svgOrigin: '10 -246', smoothOrigin: false });
  if (browFar !== null) gsap.set(browFar, { svgOrigin: '-52 -243', smoothOrigin: false });
  if (mouth !== null) gsap.set(mouth, { svgOrigin: '-24 -182', smoothOrigin: false });
  startLife();

  const touchDown = (): void => {
    const feet = localToClient(0, 0);
    if (feet !== null) impacto(feet.x, feet.y, 0.6);
    raiseDust();
  };

  return {
    root,
    pose,
    poke,
    kick,
    anchorPoint,
    localToClient,
    lookAtClient,
    lookAtViewer: (seconds = 0.14) => movePupils(0, 0, seconds),
    blink,
    shutEyes(shutSeconds, openSeconds) {
      if (eyes.length === 0 || options.still) return;
      gsap
        .timeline({ defaults: { overwrite: 'auto' } })
        .to(eyes, { scaleY: 0.08, duration: shutSeconds, ease: 'power1.in' })
        .to(eyes, { scaleY: 1, duration: openSeconds, ease: 'power1.out' });
    },
    hold() {
      holds += 1;
      let released = false;
      return () => {
        if (released) return;
        released = true;
        holds -= 1;
      };
    },
    alReposo,
    onMotion(listener) {
      motionListeners.add(listener);
      return () => motionListeners.delete(listener);
    },
    hop(height) {
      if (options.still) return;
      r.sq.v -= 5;
      wake();
      gsap
        .timeline({ defaults: { overwrite: 'auto' } })
        .to(rig, { y: -height, duration: 0.16, ease: 'power2.out' })
        .to(rig, { y: 0, duration: 0.16, ease: 'power2.in' })
        .call(touchDown);
    },
    float(height, seconds) {
      if (options.still) return;
      gsap
        .timeline({ defaults: { overwrite: 'auto' } })
        .to(rig, { y: -height, duration: seconds * 0.55, ease: 'sine.inOut' })
        .to(rig, { y: -height * 0.86, duration: seconds * 0.45, ease: 'sine.inOut' })
        .to(rig, { y: 0, duration: FALL_SECONDS, ease: 'power2.in' })
        .call(touchDown);
    },
    dispose() {
      disposed = true;
      castLoop.sleep(motor);
      viewObserver.disconnect();
      stopListeningImpact();
      stopListeningPress();
      svg.removeEventListener('pointerdown', onPointerDown);
      svg.removeEventListener('touchstart', onTouchStart);
      document.removeEventListener('selectstart', onSelectStart);
      button?.removeEventListener('click', onButtonClick);
      removeEventListener('pointermove', onPointerMove);
      removeEventListener('pointermove', onDragMove);
      removeEventListener('pointerup', onDragEnd);
      removeEventListener('pointercancel', onDragEnd);
      reaction?.kill();
      sip?.kill();
      breath?.kill();
      blinkCall?.kill();
      sipCall?.kill();
      moodCall?.kill();
      const animated = [rig, upper, gHead, gArmFar, pupilNear, pupilFar, browNear, browFar, mouth, ...eyes].filter((part) => part !== null);
      gsap.killTweensOf(animated);
      for (const part of [...animated, all, shadow, rHead, rArmFar, rArmNear, rThermos, rCap, rGourd]) part?.removeAttribute('transform');
      fx.replaceChildren();
      dust.replaceChildren();
      setTurned(false);
      delete root.dataset['grabbing'];
    }
  };
}

// ---------- Every instance on the page ----------

const operators = new Map<string, OperatorHandle>();

/** Hydrates every [data-operator] on the page. Called again when a motion condition flips. */
export function attachAllOperators(options: OperatorOptions): void {
  for (const root of document.querySelectorAll('[data-operator]')) {
    const instance = root instanceof HTMLElement ? root.dataset['operator'] : undefined;
    if (root instanceof HTMLElement && instance !== undefined) operators.set(instance, attachOperator(root, options));
  }
}

export function disposeAllOperators(): void {
  for (const operator of operators.values()) operator.dispose();
  operators.clear();
}

/** The handle for one instance: cover, parts, op1, op4, card, back or talks. Null until hydrated. */
export const operatorFor = (instance: string): OperatorHandle | null => operators.get(instance) ?? null;
