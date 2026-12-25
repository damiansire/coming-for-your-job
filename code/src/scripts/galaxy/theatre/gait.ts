// How somebody goes from one place to another on their feet. A foot that is down stays where it landed, and the hips go
// over it: that is what makes a body weigh something.

import { STANDING, type Stance } from './cast';
import { through, type Key } from './time';

type Legs = Required<Pick<Stance, 'at' | 'nearFoot' | 'farFoot'>>;
export interface Gait extends Legs {
  /** From -1 to 1: which leg is in front. The arms go the other way around. */
  readonly swing: number;
}

/** How far the ankle is from the ground, for someone of size 1. */
const ANKLE = 11;
/** How far someone of size 1 goes with one step of each foot. */
const STRIDE = { walk: 94, run: 178 } as const;

/** Both feet on the ground, each one this far to its side. */
export function planted(x: number, ground: number, size: number, apart = 15, facing: 1 | -1 = 1): Pick<Legs, 'nearFoot' | 'farFoot'> {
  const y = ground - ANKLE * size;
  return { nearFoot: { x: x - facing * apart * size, y }, farFoot: { x: x + facing * apart * size, y } };
}
/** On both feet, with the hips over them. */
export const standing = (x: number, ground: number, size: number, apart = 15, facing: 1 | -1 = 1): Legs => ({ at: { x, y: ground - STANDING * size }, ...planted(x, ground, size, apart, facing) });

/** One foot through a whole turn: how far in front of the hips, how high, and how much it is on its toes. */
interface Turn {
  readonly along: readonly Key[];
  readonly high: readonly Key[];
  readonly toes: readonly Key[];
}
const WALK: Turn = {
  along: [[0, 0.3], [0.6, -0.3], [0.8, -0.02], [1, 0.3]],
  high: [[0, 0.02], [0.08, 0], [0.46, 0], [0.62, 0.08], [0.78, 0.13], [1, 0.02]],
  toes: [[0, -16], [0.1, 0], [0.45, 0], [0.62, 30], [0.86, -6], [1, -16]]
};
const RUN: Turn = {
  along: [[0, 0.17], [0.36, -0.2], [0.54, -0.33], [0.78, 0.04], [0.92, 0.22], [1, 0.17]],
  high: [[0, 0], [0.3, 0], [0.54, 0.27], [0.76, 0.24], [0.92, 0.06], [1, 0]],
  toes: [[0, -8], [0.1, 0], [0.28, 0], [0.42, 48], [0.7, 26], [1, -8]]
};

function going(kind: 'walk' | 'run', x: number, gone: number, ground: number, size: number, facing: 1 | -1): Gait {
  const { along, high, toes } = kind === 'walk' ? WALK : RUN;
  const long = STRIDE[kind] * size;
  const turns = gone / long;
  const foot = (late: number): Legs['nearFoot'] => {
    const phase = (((turns + late) % 1) + 1) % 1;
    // The hips go at one pace, so while it is down it goes back at that same pace.
    const down = kind === 'walk' ? 0.6 : 0.36;
    const [front, back] = [along[0]?.[1] ?? 0, along[1]?.[1] ?? 0];
    const out = phase < down ? front + ((back - front) * phase) / down : through(phase, ...along);
    return { x: x + facing * out * long, y: ground - ANKLE * size - through(phase, ...high) * long, turn: through(phase, ...toes) };
  };
  const low = kind === 'walk' ? 5 + 2.4 * Math.cos((turns - 0.05) * Math.PI * 4) : 13 + 6 * Math.cos((turns - 0.17) * Math.PI * 4);
  return { at: { x, y: ground - (STANDING - low) * size }, nearFoot: foot(0), farFoot: foot(0.5), swing: Math.cos(turns * Math.PI * 2) };
}

/** How somebody goes: how big they are, and how far they have got at every second. */
export interface Going {
  readonly size: number;
  gone(t: number): number;
}
const LOOKS_PER_SECOND = 120;
/** When their feet land, one after the other, until some second. */
export function footfalls(kind: 'walk' | 'run', { size, gone }: Going, until: number): readonly number[] {
  const step = (STRIDE[kind] * size) / 2;
  const stepsBy = (look: number): number => Math.floor(gone(look / LOOKS_PER_SECOND) / step);
  const looks = Array.from({ length: Math.floor(until * LOOKS_PER_SECOND) }, (_, index) => index + 1);
  return looks.filter((look) => stepsBy(look) > stepsBy(look - 1)).map((look) => look / LOOKS_PER_SECOND);
}

/** Somebody who walks: how far they have gone, in scene units, says where in the step they are. */
export const walking = (x: number, gone: number, ground: number, size: number, facing: 1 | -1 = 1): Gait => going('walk', x, gone, ground, size, facing);
export const running = (x: number, gone: number, ground: number, size: number, facing: 1 | -1 = 1): Gait => going('run', x, gone, ground, size, facing);
