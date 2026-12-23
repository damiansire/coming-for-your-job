// Spreads stars over a shape. They push each other away until none is closer to another than the rest are, and the ones at
// the edge end up in line along it: that is what keeps an outline clean when it is made of dots.

import { hash } from '../../core/seed';

export interface Region {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
  readonly area: number;
  /** How far inside it a place is, in its own units. Below zero it is outside. */
  readonly depth: (x: number, y: number) => number;
}

/** How far apart things in rows that interlock are when each one has a square unit to itself. */
const INTERLOCKED = 1.0746;
/** How far from the edge a star stays, in stars. */
const EDGE = 0.45;
const ROUNDS = 14;
/** How far away a star still pushes another, and how hard, in stars. */
const PUSH = { reach: 1.22, force: 0.34, most: 0.4 } as const;

export const spacing = (area: number, count: number): number => INTERLOCKED * Math.sqrt(area / Math.max(1, count));

/** Places in rows over all of it, a little out of line. */
function sow({ left, top, width, height, depth }: Region, step: number, seed: number): readonly number[] {
  const found: number[] = [];
  const between = step * 0.866;
  let key = seed;
  for (let row = 0; (row + 0.5) * between < height; row += 1) {
    for (let x = row % 2 === 0 ? step * 0.25 : step * 0.75; x < width; x += step) {
      key += 1;
      const at = left + x + (hash(key + 0.17) - 0.5) * step * 0.5;
      const down = top + (row + 0.5) * between + (hash(key + 0.71) - 0.5) * step * 0.5;
      if (depth(at, down) > 0) found.push(at, down);
    }
  }
  return found;
}

/** Where this many stars go in a region, as x and y one after another. It stops after every round, for whoever is in a hurry. */
export function* scatter(region: Region, count: number, seed: number): Generator<void, Float32Array> {
  const places = new Float32Array(count * 2);
  if (count === 0) return places;
  const step = spacing(region.area, count);
  let sown: readonly number[] = [];
  for (let tight = 1; tight > 0.15 && sown.length < count * 2; tight *= 0.9) sown = sow(region, step * tight, seed);
  const all = sown.length / 2;
  if (all === 0) {
    // Thinner than a star. They go along the middle of it.
    for (let star = 0; star < count; star += 1) {
      places[star * 2] = region.left + ((star + 0.5) / count) * region.width;
      places[star * 2 + 1] = region.top + region.height / 2;
    }
    return places;
  }
  for (let star = 0; star < count; star += 1) {
    const from = Math.floor((star * all) / count) * 2;
    places[star * 2] = sown[from] ?? 0;
    places[star * 2 + 1] = sown[from + 1] ?? 0;
  }

  const reach = step * PUSH.reach;
  const across = Math.max(1, Math.ceil(region.width / reach) + 1);
  const down = Math.max(1, Math.ceil(region.height / reach) + 1);
  const heads = new Int32Array(across * down);
  const nexts = new Int32Array(count);
  const cellOf = (x: number, y: number): number =>
    Math.min(down - 1, Math.max(0, Math.floor((y - region.top) / reach))) * across + Math.min(across - 1, Math.max(0, Math.floor((x - region.left) / reach)));
  const edge = step * EDGE;
  const feel = step * 0.3;

  for (let round = 0; round < ROUNDS; round += 1) {
    heads.fill(-1);
    for (let star = 0; star < count; star += 1) {
      const cell = cellOf(places[star * 2] ?? 0, places[star * 2 + 1] ?? 0);
      nexts[star] = heads[cell] ?? -1;
      heads[cell] = star;
    }
    for (let star = 0; star < count; star += 1) {
      const x = places[star * 2] ?? 0;
      const y = places[star * 2 + 1] ?? 0;
      let pushX = 0;
      let pushY = 0;
      const column = Math.min(across - 1, Math.max(0, Math.floor((x - region.left) / reach)));
      const row = Math.min(down - 1, Math.max(0, Math.floor((y - region.top) / reach)));
      for (let r = Math.max(0, row - 1); r <= Math.min(down - 1, row + 1); r += 1) {
        for (let c = Math.max(0, column - 1); c <= Math.min(across - 1, column + 1); c += 1) {
          for (let other = heads[r * across + c] ?? -1; other >= 0; other = nexts[other] ?? -1) {
            if (other === star) continue;
            const dx = x - (places[other * 2] ?? 0);
            const dy = y - (places[other * 2 + 1] ?? 0);
            // Not hypot: it is ten times slower, and this is where all the time goes.
            const away = Math.sqrt(dx * dx + dy * dy);
            if (away >= reach) continue;
            if (away < 1e-4) {
              pushX += hash(star + 0.3) - 0.5;
              pushY += hash(star + 0.6) - 0.5;
              continue;
            }
            const force = (1 - away / reach) / away;
            pushX += dx * force;
            pushY += dy * force;
          }
        }
      }
      const hard = Math.sqrt(pushX * pushX + pushY * pushY) * PUSH.force;
      const most = hard > PUSH.most ? PUSH.most / hard : 1;
      let toX = x + pushX * PUSH.force * step * most;
      let toY = y + pushY * PUSH.force * step * most;
      const deep = region.depth(toX, toY);
      if (deep < edge) {
        const slopeX = region.depth(toX + feel, toY) - region.depth(toX - feel, toY);
        const slopeY = region.depth(toX, toY + feel) - region.depth(toX, toY - feel);
        const steep = Math.sqrt(slopeX * slopeX + slopeY * slopeY);
        if (steep > 1e-4) {
          const back = Math.min(step * 0.8, edge - deep);
          toX += (slopeX / steep) * back;
          toY += (slopeY / steep) * back;
        }
        // It would rather stay where it was than get out.
        if (region.depth(toX, toY) <= Math.min(0, region.depth(x, y))) continue;
      }
      places[star * 2] = toX;
      places[star * 2 + 1] = toY;
    }
    yield;
  }
  return places;
}
