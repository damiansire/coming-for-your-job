import { describe, expect, it } from 'vitest';
import { milestonePixelFor, onFirstReach, pixelFor, type Milestone, type Visit } from './visits';

const VISIT: Visit = { host: 'www.damiansire.com', path: '/talks/', title: 'Talks · Damián Sire', referrer: 'https://example.com/?a=1&b=2', isAutomated: false };

describe('pixelFor', () => {
  it('counts the published site, with or without www', () => {
    for (const host of ['damiansire.com', 'www.damiansire.com']) {
      const pixel = new URL(pixelFor({ ...VISIT, host }) ?? '');
      expect(pixel.origin + pixel.pathname).toBe('https://damiansire.goatcounter.com/count');
      expect(Object.fromEntries(pixel.searchParams)).toEqual({ p: VISIT.path, t: VISIT.title, r: VISIT.referrer });
    }
  });

  it('counts GitHub Pages apart, under its own prefix', () => {
    const pixel = new URL(pixelFor({ ...VISIT, host: 'damiansire.github.io', path: '/coming-for-your-job/' }) ?? '');
    expect(pixel.searchParams.get('p')).toBe('/github-pages/coming-for-your-job/');
  });

  it.each(['localhost', 'preview.example.app', 'notdamiansire.com', 'someone.github.io'])('leaves %s out', (host) => {
    expect(pixelFor({ ...VISIT, host })).toBeNull();
  });

  it('leaves captures and tests out', () => {
    expect(pixelFor({ ...VISIT, isAutomated: true })).toBeNull();
  });
});

const BEAT_12: Milestone = { name: 'coming-for-your-job/beat-12', title: '12 · the line' };

describe('milestonePixelFor', () => {
  it('sends an event with the same pixel as a visit', () => {
    const pixel = new URL(milestonePixelFor(VISIT, BEAT_12) ?? '');
    expect(pixel.origin + pixel.pathname).toBe('https://damiansire.goatcounter.com/count');
    expect(Object.fromEntries(pixel.searchParams)).toEqual({ p: BEAT_12.name, t: BEAT_12.title, e: 'true' });
  });

  it('names the GitHub Pages milestones apart', () => {
    const pixel = new URL(milestonePixelFor({ ...VISIT, host: 'damiansire.github.io' }, BEAT_12) ?? '');
    expect(pixel.searchParams.get('p')).toBe('github-pages/coming-for-your-job/beat-12');
  });

  it('leaves out what a visit leaves out', () => {
    expect(milestonePixelFor({ ...VISIT, host: 'localhost' }, BEAT_12)).toBeNull();
    expect(milestonePixelFor({ ...VISIT, isAutomated: true }, BEAT_12)).toBeNull();
  });
});

describe('onFirstReach', () => {
  it('sends each milestone the first time it is reached in a visit, and only then', () => {
    const sent: string[] = [];
    const reach = onFirstReach(({ name }) => sent.push(name));
    for (const name of ['home/play', 'home/beat-1', 'home/beat-2', 'home/beat-1', 'home/beat-2', 'home/beat-3', 'home/play']) reach({ name, title: '' });
    expect(sent).toEqual(['home/play', 'home/beat-1', 'home/beat-2', 'home/beat-3']);
  });

  it('starts over in a new visit', () => {
    const sent: string[] = [];
    for (let visit = 0; visit < 2; visit++) onFirstReach(({ name }) => sent.push(name))({ name: 'home/end', title: '' });
    expect(sent).toEqual(['home/end', 'home/end']);
  });
});
