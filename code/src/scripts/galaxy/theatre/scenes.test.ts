import { describe, expect, it } from 'vitest';
import { COVER, TALK, type Picture } from '../../../content/galaxy-talk';
import type { Point } from '../shapes';
import { STAGED } from './index';
import { SCENE, type Pen, type Scene, type View } from './pen';

/** Something a scene says is there: its places, one after another, and whether it can be seen. */
interface Mark {
  readonly id: string;
  readonly at: readonly number[];
  readonly isUp: boolean;
  /** Whether its middle is on the canvas, from where the scene is looked at. */
  readonly isIn: boolean;
}

/** What a scene asks for at some moment, with a pen that only takes notes. */
function notesOf(scene: Scene, seconds: number, calm = 0): readonly Mark[] {
  const marks: Mark[] = [];
  let look: View = {};
  const isIn = (along: readonly Point[]): boolean => {
    const { at = { x: SCENE.width / 2, y: SCENE.height / 2 }, zoom = 1 } = look;
    const middle = (of: (point: Point) => number): number => along.reduce((sum, point) => sum + of(point), 0) / along.length;
    return Math.abs((middle(({ x }) => x) - at.x) * zoom) <= SCENE.width / 2 && Math.abs((middle(({ y }) => y) - at.y) * zoom) <= SCENE.height / 2;
  };
  /** What is no part of the drawing is only a mark when it is nowhere. */
  const check = (id: string, ...at: readonly number[]): void => {
    if (!at.every(Number.isFinite)) marks.push({ id, at, isUp: false, isIn: false });
  };
  const pen: Pen = {
    ribbon(id, along, half, _cloth, { shown = 1 } = {}) {
      const wide = [0, 0.5, 1].map((share) => (typeof half === 'number' ? half : half(share)));
      marks.push({ id, at: [...along.flatMap(({ x, y }) => [x, y]), ...wide], isUp: shown > 0 && wide.some((one) => one > 0.5), isIn: isIn(along) });
    },
    form(id, _form, { x, y, size = 1, turn = 0 }, { shown = 1 } = {}) {
      marks.push({ id, at: [x, y, size, turn], isUp: shown > 0 && size > 0.05, isIn: isIn([{ x, y }]) });
    },
    line(id, along, { size, from = 0, until = 1, shown = 1 }) {
      marks.push({ id, at: [...along.flatMap(({ x, y }) => [x, y]), size, from, until], isUp: size > 0 && shown > 0 && until > from, isIn: isIn(along) });
    },
    dot(id, x, y, size) {
      marks.push({ id, at: [x, y, size], isUp: size > 0.3, isIn: isIn([{ x, y }]) });
    },
    specks(id, count, each) {
      const places = Array.from({ length: count }, (_, index) => each(index)).flatMap((speck) => (speck === null ? [] : [speck.x, speck.y, speck.size]));
      marks.push({ id, at: places, isUp: false, isIn: false });
    },
    light({ at, reach = 0, near = 0, rest = 0 }) {
      check('light', at.x, at.y, reach, near, rest);
    },
    veil(veil) {
      if (veil !== null) check('veil', veil.at.x, veil.at.y, veil.wide, veil.tall, veil.soft ?? 0);
    },
    view(view) {
      look = view;
      check('view', view.at?.x ?? 0, view.at?.y ?? 0, view.zoom ?? 1, view.turn ?? 0);
    }
  };
  scene.draw(pen, seconds, calm);
  return marks;
}

const FRAME = 1 / 60;
/** How long somebody may be looking at it: there are lines that take longer to say than anything lasts. */
const LONG_LOOK = 16;
/** Farther than this from one frame to the next, in scene units, nobody sees it move: it is here and then it is there. */
const LEAP = 48;

const asked = new Set([COVER, ...TALK.flatMap(({ phrases }) => phrases?.flatMap(({ picture }) => (picture === null ? [] : [picture])) ?? [])]);

it('has a scene for everything they tell and for the first screen, and none that nobody asks for', () => {
  expect(Object.keys(STAGED).sort()).toEqual([...asked].sort());
});

/** What moves too far from one frame to the next. */
function leapsIn(frames: readonly (readonly Mark[])[]): readonly string[] {
  const leaps: string[] = [];
  frames.forEach((marks, frame) => {
    const before = new Map((frames[frame - 1] ?? []).map((mark) => [mark.id, mark]));
    for (const { id, at, isUp } of marks) {
      const last = before.get(id);
      if (last === undefined || !isUp || !last.isUp || last.at.length !== at.length) continue;
      const farthest = Math.max(...at.map((value, index) => Math.abs(value - (last.at[index] ?? value))));
      if (farthest > LEAP) leaps.push(`${id} at ${(frame * FRAME).toFixed(2)}: ${farthest.toFixed(0)}`);
    }
  });
  return leaps;
}

describe.each(Object.entries(STAGED) as [Picture, Scene][])('%s', (_, scene) => {
  const frames = Array.from({ length: Math.ceil(LONG_LOOK / FRAME) }, (__, frame) => notesOf(scene, frame * FRAME));
  /** The same, left there to be looked at from the moment it has told what it tells. */
  const calm = Array.from({ length: Math.ceil(LONG_LOOK / FRAME) }, (__, frame) => notesOf(scene, frame * FRAME, Math.max(0, frame * FRAME - scene.told)));

  it('has told what it tells before it is over, and its best moment is one of them', () => {
    expect(scene.told).toBeLessThanOrEqual(scene.lasts);
    expect(scene.best).toBeLessThanOrEqual(scene.told + 0.5);
  });

  it('asks for the same parts on every frame, each of them once', () => {
    const ids = (frames[0] ?? []).map(({ id }) => id).sort();
    expect(new Set(ids).size).toBe(ids.length);
    for (const marks of [...frames, ...calm]) expect(marks.map(({ id }) => id).sort()).toEqual(ids);
  });

  it('knows where everything is at any moment', () => {
    expect([...frames, ...calm].flatMap((marks) => marks.filter(({ at }) => !at.every(Number.isFinite)))).toEqual([]);
  });

  it.each(['best', 'told'] as const)('is on the canvas at its %s', (moment) => {
    const up = notesOf(scene, scene[moment]).filter((mark) => mark.isUp);
    expect(up.length).toBeGreaterThan(0);
    expect(up.filter((mark) => mark.isIn).length / up.length).toBeGreaterThan(0.5);
  });

  it('never leaps: what moves can be followed', () => {
    expect(leapsIn(frames)).toEqual([]);
    expect(leapsIn(calm)).toEqual([]);
  });
});

/** Nobody on the stage is a photograph: even after everything has happened, something of whoever is there moves. */
it.each(TALK.flatMap(({ over }) => (over === null ? [] : [over])).filter((picture, index, all) => all.indexOf(picture) === index))('goes on breathing while she talks over %s', (picture) => {
  const scene = STAGED[picture];
  const from = scene.lasts + 1;
  const [one, other] = [notesOf(scene, from, 2), notesOf(scene, from + 1.1, 3.1)];
  const moved = one.filter(({ id, at, isUp }) => isUp && other.find((mark) => mark.id === id)?.at.some((value, index) => Math.abs(value - (at[index] ?? value)) > 0.2));
  expect(moved.length).toBeGreaterThan(2);
});

it('stops drawing when she asks', () => {
  const tipAt = (seconds: number, calm: number): readonly number[] => notesOf(STAGED.waiting, seconds, calm).find(({ id }) => id === 'pencil')?.at.slice(0, 2) ?? [];
  const far = (one: readonly number[], other: readonly number[]): number => Math.hypot((one[0] ?? 0) - (other[0] ?? 0), (one[1] ?? 0) - (other[1] ?? 0));
  expect(far(tipAt(12.6, 0), tipAt(13, 0))).toBeGreaterThan(20);
  expect(far(tipAt(14.6, 2), tipAt(15, 2.4))).toBeLessThan(4);
});

/** The hand is where a ribbon called like its arm ends. What it holds is anywhere along that other one. */
it.each([
  ['patting', 'sits.arm-near', 'pencil.wood'],
  ['mending', 'her.arm-near', 'pencil.wood'],
  ['insisting', 'her.arm-near', 'pencil.wood']
] as const)('never lets go of what it works with in %s', (picture, arm, held) => {
  const apart = Array.from({ length: Math.ceil(STAGED[picture].lasts / FRAME) }, (_, frame) => {
    const marks = notesOf(STAGED[picture], frame * FRAME);
    const [, , , , handX = NaN, handY = NaN] = marks.find(({ id }) => id === arm)?.at ?? [];
    const [x = NaN, y = NaN, endX = NaN, endY = NaN] = marks.find(({ id }) => id === held)?.at ?? [];
    const along = Math.min(1, Math.max(0, ((handX - x) * (endX - x) + (handY - y) * (endY - y)) / ((endX - x) ** 2 + (endY - y) ** 2)));
    return Math.hypot(x + (endX - x) * along - handX, y + (endY - y) * along - handY);
  });
  expect(Math.max(...apart)).toBeLessThan(6);
});

it.each([
  ['taking', 'him.torso'],
  ['offering', 'her.palm']
] as const)('shows whoever comes in late in the still of %s: %s', (picture, id) => {
  const scene = STAGED[picture];
  expect(notesOf(scene, scene.best).find((mark) => mark.id === id)?.isUp).toBe(true);
});
