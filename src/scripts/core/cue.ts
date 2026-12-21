// A small bus for moments other features may care about: the sound module plays them and the service
// record counts them. With neither loaded a cue costs one event with no listeners, so both stay
// deletable without touching the code that fires them.

export type CueName = 'thud' | 'poke' | 'accent-tap' | 'key' | 'feed' | 'bounce' | 'chime' | 'ding';

export interface CueDetail {
  readonly name: CueName;
  /** 0 to 1. Thuds use it for level, pokes for how annoyed he is. */
  readonly level: number;
}

const CUE_EVENT = 'manual:cue';

export function cue(name: CueName, level = 1): void {
  dispatchEvent(new CustomEvent<CueDetail>(CUE_EVENT, { detail: { name, level } }));
}

function isCueDetail(detail: unknown): detail is CueDetail {
  return typeof detail === 'object' && detail !== null && 'name' in detail && 'level' in detail;
}

/** Returns the unsubscribe. */
export function onCue(listener: (detail: CueDetail) => void): () => void {
  const handle = (event: Event): void => {
    if (event instanceof CustomEvent && isCueDetail(event.detail)) listener(event.detail);
  };
  addEventListener(CUE_EVENT, handle);
  return () => removeEventListener(CUE_EVENT, handle);
}

/** What the service record on p. 09 counts. Only things that really happened in this visit. */
export type TallyName = 'main-held-ms' | 'balls-dropped' | 'expressions-compiled' | 'regressions-caught' | 'accent-taps' | 'stamps-used' | 'bell-rings';

// Kept here and not only announced, because a visitor runs the experiments long before the record's chunk loads.
// One total per counter, so a long visit costs nothing more than a short one. This file ships in the first load's
// budget, so: one listener, since the record is the only reader, and amount before name, which is the order
// Map.forEach calls with and lets the whole replay be one call.
const totals = new Map<TallyName, number>();
let hearing: ((amount: number, name: TallyName) => void) | null = null;

export function tally(name: TallyName, amount = 1): void {
  totals.set(name, (totals.get(name) ?? 0) + amount);
  hearing?.(amount, name);
}

/** Hands over the visit so far, then everything that happens next. Returns the unsubscribe. */
export function onTally(listener: (amount: number, name: TallyName) => void): () => void {
  totals.forEach(listener);
  hearing = listener;
  return () => {
    hearing = null;
  };
}
