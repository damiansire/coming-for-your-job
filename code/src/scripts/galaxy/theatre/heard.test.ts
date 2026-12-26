import { existsSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { recordedAs, soundFile, SOUNDS, type Sound } from '../../../content/galaxy-sounds';
import { TALK, type Picture } from '../../../content/galaxy-talk';
import { ALWAYS, heardAround, windForce } from '../score';
import { anotherTake } from '../sounds';
import { between, cue, every, type Heard } from './heard';
import { footfalls } from './gait';
import { STAGED } from './index';
import type { Scene } from './pen';

const FOLDER = new URL('../../../../public/sounds/', import.meta.url);
const NAMES = Object.keys(SOUNDS).filter((name): name is Sound => name in SOUNDS);
const scenes = Object.entries(STAGED) as [Picture, Scene][];
const takesOf = ({ sound, take }: Heard): readonly string[] => (take === undefined ? Array.from({ length: recordedAs(sound).takes }, (_, one) => soundFile(sound, one)) : [soundFile(sound, take)]);

/** Nothing sounds before the first touch, and in the others what matters is what is not there. */
const SILENT: readonly Picture[] = ['unsent', 'mouthing', 'speechless', 'halfway', 'unseen', 'correcting', 'vanishing', 'leaning', 'insisting'];

it('has every recording it asks for, and none that nobody asks for', () => {
  const files = readdirSync(FOLDER).filter((name) => name.endsWith('.mp3'));
  expect(files.sort()).toEqual(NAMES.flatMap((sound) => takesOf({ sound })).sort());
  expect(existsSync(new URL('NOTICE.txt', FOLDER))).toBe(true);
  const heard = [...scenes.flatMap(([, scene]) => scene.heard ?? []), ...TALK.flatMap(heardAround), ...ALWAYS];
  expect(files.filter((file) => !heard.some((one) => takesOf(one).includes(file)))).toEqual([]);
});

it('is silent only where it means to be', () => {
  expect(scenes.flatMap(([picture, { heard = [] }]) => (heard.length === 0 ? [picture] : [])).sort()).toEqual([...SILENT].sort());
});

describe.each(scenes)('%s', (_, { heard = [], lasts }) => {
  it('is heard while it happens, with recordings there are', () => {
    for (const { at, sound, take = 0 } of heard) {
      expect(at).toBeGreaterThanOrEqual(0);
      expect(at).toBeLessThanOrEqual(lasts);
      expect(take).toBeLessThan(recordedAs(sound).takes);
    }
  });

  it('plays each thing once, however the frames fall', () => {
    for (const fps of [144, 60, 23]) {
      const frames = Array.from({ length: Math.ceil((lasts + 1) * fps) }, (__, frame) => between(heard, frame / fps, (frame + 1) / fps));
      expect(frames.flat()).toHaveLength(heard.length);
    }
  });
});

it('repeats a sound at a steady pace, up to the last one', () => {
  expect(every(0.5, 1, 2.2)).toEqual([1, 1.5, 2]);
  expect(every(0.5, 3, 2)).toEqual([]);
  expect(between([cue(0, 'tap'), cue(1, 'tap')], 0, 1)).toEqual([cue(0, 'tap')]);
});

it('hears a step each time a foot lands', () => {
  const steady = footfalls('walk', { size: 1, gone: (t) => t * 94 }, 3);
  expect(steady).toHaveLength(6);
  steady.forEach((at, index) => expect(at).toBeCloseTo((index + 1) / 2, 1));
  expect(footfalls('walk', { size: 1, gone: () => 10 }, 3)).toEqual([]);
});

it('never plays the same recording twice in a row', () => {
  for (let last = 0; last < 5; last += 1) for (const luck of [0, 0.3, 0.6, 0.999]) expect(anotherTake(5, last, luck)).not.toBe(last);
  expect(anotherTake(1, 0, 0.9)).toBe(0);
  expect(anotherTake(3, null, 0.999)).toBe(2);
});

it('sounds only when it goes somewhere, and more the faster it goes', () => {
  expect(windForce({ x: 0, y: 0 }, 0)).toBe(0);
  // The air of the storm, and that of the highest place.
  expect(windForce({ x: 0.12, y: 0 }, 0)).toBe(0);
  const forces = [0.3, 0.9, 1.9, 5].map((x) => windForce({ x, y: 0 }, 0));
  expect(forces).toEqual([...forces].sort((one, other) => one - other));
  expect(forces.at(-1)).toBe(1);
  expect(windForce({ x: 0, y: 0 }, 26)).toBeGreaterThan(0.3);
});
