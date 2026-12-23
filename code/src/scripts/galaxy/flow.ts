// Who goes where when the stars turn into something else. Nobody can tell one star from another, so the ones that are there
// trade places before they set off: each takes the place that is nearest to it in the new drawing. What is on the left
// goes to the left and what is together stays together, so one drawing melts into the next instead of blowing up.
//
// It happens between two frames, in the middle of the talk, so it has to be quick: nothing here is sorted, only halved.

/** Some stars and where they are, looked up by star. */
interface Crowd {
  readonly x: Float32Array;
  readonly y: Float32Array;
}

/** A group this small goes as it comes: any of its stars is next to any of its places. */
const NEXT_TO_EACH_OTHER = 3;
/** How many of a group are asked where they are, to know whether it is wide or tall. */
const ASKED = 40;

/** Puts the ones that belong before the middle, by one of their coordinates, before it. */
function part(order: Int32Array, by: Float32Array, from: number, until: number, middle: number): void {
  let low = from;
  let high = until - 1;
  while (low < high) {
    const pivot = by[order[(low + high) >> 1] ?? 0] ?? 0;
    let left = low;
    let right = high;
    while (left <= right) {
      while ((by[order[left] ?? 0] ?? 0) < pivot) left += 1;
      while ((by[order[right] ?? 0] ?? 0) > pivot) right -= 1;
      if (left > right) break;
      const one = order[left] ?? 0;
      order[left] = order[right] ?? 0;
      order[right] = one;
      left += 1;
      right -= 1;
    }
    if (middle <= right) high = right;
    else if (middle >= left) low = left;
    else return;
  }
}

function reach(order: Int32Array, by: Float32Array, from: number, until: number): number {
  const step = Math.max(1, Math.floor((until - from) / ASKED));
  let least = Infinity;
  let most = -Infinity;
  for (let index = from; index < until; index += step) {
    const value = by[order[index] ?? 0] ?? 0;
    if (value < least) least = value;
    if (value > most) most = value;
  }
  return most - least;
}

/** Halves both crowds over and over, always the same way, until the few that are left of each can go together. */
function pair(sources: Int32Array, from: Crowd, places: Int32Array, to: Crowd, start: number, end: number, given: Int32Array): void {
  if (end - start <= NEXT_TO_EACH_OTHER) {
    for (let index = start; index < end; index += 1) given[places[index] ?? 0] = sources[index] ?? 0;
    return;
  }
  const wide = reach(places, to.x, start, end) + reach(sources, from.x, start, end);
  const tall = reach(places, to.y, start, end) + reach(sources, from.y, start, end);
  const middle = (start + end) >> 1;
  part(sources, wide > tall ? from.x : from.y, start, end, middle);
  part(places, wide > tall ? to.x : to.y, start, end, middle);
  pair(sources, from, places, to, start, middle, given);
  pair(sources, from, places, to, middle, end, given);
}

/** As many as asked for, taken from the first to the last without leaving a hole, and the ones left. */
function some(all: Int32Array, count: number): readonly [taken: Int32Array, left: Int32Array] {
  if (all.length <= count) return [all, new Int32Array(0)];
  const taken = new Int32Array(count);
  const left = new Int32Array(all.length - count);
  let next = 0;
  for (let index = 0; index < all.length; index += 1) {
    const star = all[index] ?? 0;
    if (Math.floor(((index + 1) * count) / all.length) > next) {
      taken[next] = star;
      next += 1;
    } else {
      left[index - next] = star;
    }
  }
  return [taken, left];
}

/** The stars a drawing takes for one of its parts. */
interface Share {
  readonly first: number;
  readonly count: number;
}

/** Two drawings that have something in common, and the stars it takes in each. */
export interface Shared {
  readonly before: Share;
  readonly after: Share;
}

export interface Move {
  /** Where every star is, and where the one that takes its number has to be. */
  readonly from: Crowd;
  readonly to: Crowd;
  /** 1 for each one that can be seen there. */
  readonly seen: Uint8Array;
  readonly willBeSeen: Uint8Array;
  /** 1 for each one that stays itself. */
  readonly tied: Uint8Array;
  readonly shared: readonly Shared[];
  /** Where each one is in its own part, for what two drawings have in common. */
  readonly home: { readonly before: Crowd; readonly after: Crowd } | null;
}

/** For every star, the one whose place it takes over. */
export function trade({ from, to, seen, willBeSeen, tied, shared, home }: Move): Int32Array {
  const everyone: Share = { first: 0, count: tied.length };
  const given = Int32Array.from(tied, (_, star) => star);
  /** The stars that have nowhere to go yet, and the places that have nobody. */
  const free = tied.map((is) => 1 - is);
  const open = free.slice();

  /** The ones of a part that are still to be given and can be seen, or cannot. */
  const those = ({ first, count }: Share, left: Uint8Array, sight: Uint8Array, isSeen: 0 | 1): Int32Array => {
    const found = new Int32Array(count);
    let next = 0;
    for (let star = first; star < first + count; star += 1) {
      if (left[star] !== 1 || sight[star] !== isSeen) continue;
      found[next] = star;
      next += 1;
    }
    return found.subarray(0, next);
  };
  const send = (sources: Int32Array, places: Int32Array, here: Crowd = from, there: Crowd = to): readonly [staying: Int32Array, empty: Int32Array] => {
    const both = Math.min(sources.length, places.length);
    const [going, staying] = some(sources, both);
    const [taken, empty] = some(places, both);
    for (const star of going) free[star] = 0;
    for (const place of taken) open[place] = 0;
    pair(going, here, taken, there, 0, both, given);
    return [staying, empty];
  };

  if (home !== null) {
    for (const { before, after } of shared) send(those(before, free, seen, 1), those(after, open, willBeSeen, 1), home.before, home.after);
  }
  const [staying, empty] = send(those(everyone, free, seen, 1), those(everyone, open, willBeSeen, 1));
  // The ones nobody needs any more go out on their way to a place that cannot be seen yet, and the missing ones come from the dark.
  const [, hidden] = send(staying, those(everyone, open, willBeSeen, 0));
  const [asleep] = send(those(everyone, free, seen, 0), empty);
  send(asleep, hidden);
  return given;
}
