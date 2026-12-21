// Every blow on the page goes through impacto(), whether it came from a poke, a landing or a stamp. It
// shakes each listening rig by distance and raises a gust they all read. Scripted gags call it at the
// moment of contact, so a scripted hit and a real one feel the same.

import { clamp } from './springs';

export interface Impulse {
  readonly rot: number;
  readonly skew: number;
  readonly sq: number;
  readonly head: number;
  readonly arms: number;
}

// Where a rig is "hit from" in its own units: its middle, since its origin is at the feet.
const BODY_CENTER_Y = -150;
const REACH_UNITS = 1000;
const MIN_NEARNESS = 0.12;

/** The velocity a blow of force f adds, for a point in the rig's own units. Pushes away from the blow. */
export function impulseAt(localX: number, localY: number, force: number): Impulse {
  const away = -localX;
  const distance = Math.hypot(away, BODY_CENTER_Y - localY);
  const near = clamp(1 - distance / REACH_UNITS, MIN_NEARNESS, 1);
  const side = away >= 0 ? 1 : -1;
  return {
    rot: side * force * near * 150,
    skew: -side * force * near * 50,
    sq: force * near * 3.5,
    head: side * force * near * 120,
    arms: force * near * 160
  };
}

// ---------- Gust: one shared number that rises fast and falls slow ----------

const GUST_CALM = 0;
const GUST_HOLD_MS = 650;

let gust = GUST_CALM;
let gustTarget = GUST_CALM;
let gustUntil = 0;
let gustStamp = -1;

function raiseGust(strength: number): void {
  gustTarget = Math.max(gustTarget, strength);
  gustUntil = performance.now() + GUST_HOLD_MS;
}

/** Several rigs read this each frame, so a repeated call for the same frame does nothing. */
export function stepGust(nowMs: number, dt: number): number {
  if (nowMs === gustStamp) return gust;
  gustStamp = nowMs;
  if (nowMs > gustUntil) gustTarget = GUST_CALM;
  const rate = gustTarget > gust ? 6 : 1.1;
  gust += (gustTarget - gust) * Math.min(1, dt * rate);
  if (gust < 0.002 && gustTarget === GUST_CALM) gust = GUST_CALM;
  return gust;
}

export const isGustCalm = (): boolean => gust === GUST_CALM && gustTarget === GUST_CALM;

// ---------- Listeners, in screen coordinates ----------

type ImpactListener = (clientX: number, clientY: number, force: number) => void;

const listeners = new Set<ImpactListener>();

export function impacto(clientX: number, clientY: number, force: number): void {
  raiseGust(0.25 + force * 0.5);
  for (const listener of listeners) listener(clientX, clientY, force);
}

/** Returns the unsubscribe. */
export function onImpact(listener: ImpactListener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
