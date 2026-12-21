import { describe, expect, it } from 'vitest';
import { TALK } from '../../content/galaxy-talk';
import { beatMilestone, endMilestone, placeOf, playMilestone } from './milestones';

describe('milestones of the talk', () => {
  it('names each address, with or without its last slash', () => {
    expect(placeOf('/coming-for-your-job/')).toBe('coming-for-your-job');
    expect(placeOf('/coming-for-your-job')).toBe('coming-for-your-job');
    expect(placeOf('/')).toBe('home');
  });

  it('numbers the beats from 1 and titles them with the line', () => {
    expect(beatMilestone('coming-for-your-job', 11)).toEqual({ name: 'coming-for-your-job/beat-12', title: `12 · ${TALK[11]?.say.en}` });
    expect(beatMilestone('home', 0).name).toBe('home/beat-1');
  });

  it('gives every beat its own name', () => {
    const names = TALK.map((_, index) => beatMilestone('home', index).name);
    expect(new Set([...names, playMilestone('home').name, endMilestone('home').name]).size).toBe(TALK.length + 2);
  });
});
