import { describe, expect, it } from 'vitest';
import { filesFor } from './prefetch';

describe('filesFor', () => {
  it('fetches the page first and then what it waits for', () => {
    expect(filesFor('/talks/?lang=en', '/_astro/a.js /_astro/b.css')).toEqual(['/talks/?lang=en', '/_astro/a.js', '/_astro/b.css']);
  });

  it('fetches only the page when the build wrote nothing on the link', () => {
    expect(filesFor('/talks/', undefined)).toEqual(['/talks/']);
    expect(filesFor('/talks/', '  ')).toEqual(['/talks/']);
  });

  it('never asks twice for the same file', () => {
    expect(filesFor('/', '/_astro/a.js  /_astro/a.js\n/_astro/b.css')).toEqual(['/', '/_astro/a.js', '/_astro/b.css']);
  });
});
