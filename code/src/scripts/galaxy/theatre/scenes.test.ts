import { describe, expect, it } from 'vitest';
import { COVER, TALK, type Picture } from '../../../content/galaxy-talk';
import { STAGED } from './index';
import type { Pen, Scene } from './pen';

/** Something a scene says is there: its places, one after another, and whether it can be seen. */
interface Mark {
  readonly id: string;
  readonly at: readonly number[];
  readonly isUp: boolean;
}

/** What a scene asks for at some moment, with a pen that only takes notes. */
function notesOf(scene: Scene, seconds: number): readonly Mark[] {
  const marks: Mark[] = [];
  const pen: Pen = {
    ribbon(id, along, half, _cloth, { shown = 1 } = {}) {
      const wide = [0, 0.5, 1].map((share) => (typeof half === 'number' ? half : half(share)));
      marks.push({ id, at: [...along.flatMap(({ x, y }) => [x, y]), ...wide], isUp: shown > 0 && wide.some((one) => one > 0.5) });
    },
    form(id, _form, { x, y, size = 1, turn = 0 }, { shown = 1 } = {}) {
      marks.push({ id, at: [x, y, size, turn], isUp: shown > 0 && size > 0.05 });
    },
    line(id, along, { size, from = 0, until = 1, shown = 1 }) {
      marks.push({ id, at: [...along.flatMap(({ x, y }) => [x, y]), size, from, until], isUp: size > 0 && shown > 0 && until > from });
    },
    dot(id, x, y, size) {
      marks.push({ id, at: [x, y, size], isUp: size > 0.3 });
    },
    specks(id, count, each) {
      const places = Array.from({ length: count }, (_, index) => each(index)).flatMap((speck) => (speck === null ? [] : [speck.x, speck.y, speck.size]));
      marks.push({ id, at: places, isUp: false });
    },
    light() {},
    veil() {},
    view() {}
  };
  scene.draw(pen, seconds);
  return marks;
}

const FRAME = 1 / 60;
/** How long somebody may be looking at it: there are lines that take longer to say than anything lasts. */
const LONG_LOOK = 14;
/** Farther than this from one frame to the next, in scene units, nobody sees it move: it is here and then it is there. */
const LEAP = 48;

const asked = new Set([COVER, ...TALK.flatMap(({ phrases }) => phrases?.flatMap(({ picture }) => (picture === null ? [] : [picture])) ?? [])]);

it('has a scene for everything they tell and for the first screen, and none that nobody asks for', () => {
  expect(Object.keys(STAGED).sort()).toEqual([...asked].sort());
});

describe.each(Object.entries(STAGED) as [Picture, Scene][])('%s', (_, scene) => {
  const frames = Array.from({ length: Math.ceil(LONG_LOOK / FRAME) }, (__, frame) => notesOf(scene, frame * FRAME));

  it('has told what it tells before it is over, and its best moment is one of them', () => {
    expect(scene.told).toBeLessThanOrEqual(scene.lasts);
    expect(scene.best).toBeLessThanOrEqual(scene.told + 0.5);
  });

  it('asks for the same parts on every frame, each of them once', () => {
    const ids = (frames[0] ?? []).map(({ id }) => id).sort();
    expect(new Set(ids).size).toBe(ids.length);
    for (const marks of frames) expect(marks.map(({ id }) => id).sort()).toEqual(ids);
  });

  it('knows where everything is at any moment', () => {
    expect(frames.flatMap((marks) => marks.filter(({ at }) => !at.every(Number.isFinite)))).toEqual([]);
  });

  it('never leaps: what moves can be followed', () => {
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
    expect(leaps).toEqual([]);
  });
});
