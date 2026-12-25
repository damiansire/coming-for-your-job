import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { packed } from './dots';

const styles = readFileSync(new URL('../../styles/tokens.css', import.meta.url), 'utf8');

/** What the card makes of a colour: the four bytes in the order it takes them. */
const bytesOf = (colour: string): readonly number[] => [...new Uint8Array(new Uint32Array([packed(colour)]).buffer)];

describe('the colours of the dots', () => {
  it('reach the card as red, green, blue and nothing to see through', () => {
    expect(bytesOf('#FF5A36')).toEqual([0xff, 0x5a, 0x36, 0xff]);
    expect(bytesOf('#1F192A')).toEqual([0x1f, 0x19, 0x2a, 0xff]);
  });

  it('are all written with six digits that no build can make shorter', () => {
    const written = [...styles.matchAll(/^\s*--([a-z0-9-]+):\s*(#[^;]*);/gim)].map(([, name, colour]) => ({ name, colour: colour ?? '' }));
    expect(written.length).toBeGreaterThan(10);
    for (const { name, colour } of written) {
      expect(colour, name).toMatch(/^#[0-9A-F]{6}$/i);
      expect(colour, name).not.toMatch(/^#(.)\1(.)\2(.)\3$/i);
    }
  });
});
