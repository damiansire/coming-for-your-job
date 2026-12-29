// How things move in what the stars draw, as plain math. A scene is a function of the seconds since it started, so any
// moment of it can be drawn on its own, and what happens in it can be tested without drawing it.

/** The stars of a picture take a while to get to their places. From here on all of it is there, and whatever matters can begin. */
export const WHOLE = 0.6;

export const clamp = (value: number, from = 0, to = 1): number => Math.min(to, Math.max(from, value));
export const mix = (from: number, to: number, share: number): number => from + (to - from) * share;

const share = (t: number, from: number, until: number): number => (until === from ? (t < from ? 0 : 1) : clamp((t - from) / (until - from)));

/** From 0 to 1 between two moments, slow at both ends. */
export function ease(t: number, from: number, until: number): number {
  const gone = share(t, from, until);
  return gone * gone * (3 - 2 * gone);
}

/** From 0 to 1, faster and faster, like something that falls. */
export const fall = (t: number, from: number, until: number): number => share(t, from, until) ** 2;

/** From 0 to 1, slower and slower, like something that was thrown. */
export const thrown = (t: number, from: number, until: number): number => 1 - (1 - share(t, from, until)) ** 2;

/** From 0 to 1 at the same speed all the way. */
export const steady = share;

/** From 0 to 1, a little past it and back, like something with weight that stops. */
export function settle(t: number, from: number, until: number, past = 1.4): number {
  const left = share(t, from, until) - 1;
  return 1 + (past + 1) * left ** 3 + past * left ** 2;
}

/** Up to 1 at its peak and back down to 0. */
export const swell = (t: number, from: number, peak: number, until: number): number => (t < peak ? ease(t, from, peak) : 1 - ease(t, peak, until));

/** Back and forth between -1 and 1, this many times a second. */
export const sway = (t: number, rate: number, phase = 0): number => Math.sin((t * rate + phase) * Math.PI * 2);

/** Always the same number between 0 and 1 for the same one. */
export const hashed = (key: number): number => Math.abs(Math.sin(key * 12.9898 + 78.233) * 43758.5453) % 1;

export type Key = readonly [at: number, value: number];

const slopeOf = ([from, low]: Key, [until, high]: Key): number => (high - low) / (until - from);

/** How fast a value goes through a moment: as fast as both sides agree on, and still where it turns back. */
const passing = (before: number, after: number): number => (before * after <= 0 ? 0 : (2 * before * after) / (before + after));

/**
 * A value that goes through all of these at those moments. It is still only at both ends, where two in a row are the same
 * and where it turns back, so one move runs into the next instead of stopping at every one of them.
 */
export function through(t: number, ...keys: readonly Key[]): number {
  const next = keys.findIndex(([at]) => at > t);
  if (next === 0) return keys[0]?.[1] ?? 0;
  const from = keys[next - 1];
  const to = keys[next];
  if (next < 0 || from === undefined || to === undefined) return keys.at(-1)?.[1] ?? 0;
  const before = keys[next - 2];
  const after = keys[next + 1];
  const slope = slopeOf(from, to);
  const entering = before === undefined ? 0 : passing(slopeOf(before, from), slope);
  const leaving = after === undefined ? 0 : passing(slope, slopeOf(to, after));
  const length = to[0] - from[0];
  const s = (t - from[0]) / length;
  const left = 1 - s;
  return (1 + 2 * s) * left * left * from[1] + s * left * left * length * entering + s * s * (3 - 2 * s) * to[1] - s * s * left * length * leaving;
}
