import { beforeEach, describe, expect, it } from 'vitest';
import { BREATH_MS, createTurn, type Turn } from './turn';

describe('leaving a line', () => {
  let waits: number[];
  let forming: number;
  let turn: Turn;

  beforeEach(() => {
    waits = [];
    forming = 0;
    turn = createTurn(
      (ms) => waits.push(ms),
      () => forming
    );
    turn.begin();
  });

  it('rests after the line when nobody is in a hurry', () => {
    turn.finish(750);
    expect(waits).toEqual([750]);
  });

  it('never cuts a line that is still being said', () => {
    turn.hurry();
    turn.hurry();
    expect(waits).toEqual([]);
  });

  it('takes only a breath once the line it was pressed on is over', () => {
    turn.hurry();
    turn.finish(3000);
    expect(waits).toEqual([BREATH_MS]);
  });

  it('gives the line its rest back to whoever stopped the talk after asking for the next one', () => {
    turn.hurry();
    turn.unhurry();
    turn.finish(3000);
    expect(waits).toEqual([3000]);
  });

  it('lets the stars finish their drawing, even after the voice', () => {
    forming = 900;
    turn.finish(3000);
    turn.hurry();
    expect(waits).toEqual([3000, 900]);
  });

  it('hears out a voice that came late', () => {
    turn.finish(3000);
    turn.resume();
    turn.hurry();
    expect(waits).toEqual([3000]);
    turn.finish(750);
    expect(waits).toEqual([3000, BREATH_MS]);
  });

  it('forgets the hurry on the next line', () => {
    turn.hurry();
    turn.begin();
    turn.finish(750);
    expect(waits).toEqual([750]);
  });
});
