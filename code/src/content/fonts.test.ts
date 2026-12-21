import { readdirSync, readFileSync } from 'node:fs';
import { brotliDecompressSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import manifest from './font-manifest.json';
import { DISPLAY, displayGlyphs, fontRequests } from './strings';
import { readFontFacts } from './woff2';

const FONT_DIR = new URL('../../public/fonts/', import.meta.url);
// What the first load can spend on type. A generous line: it is there to catch a whole Japanese font landing here.
const MAX_FONT_BYTES = 200_000;

const faceNamed = (slug: string): (typeof manifest.faces)[number] => {
  const face = manifest.faces.find((candidate) => candidate.slug === slug);
  if (face === undefined) throw new Error(`The manifest has no ${slug}: the font subsets need to be cut again.`);
  return face;
};

const missingFrom = (text: string, covered: string): readonly string[] => {
  const carried = new Set(covered);
  return Array.from(new Set(text)).filter((char) => !carried.has(char));
};

/** Every string with a character the font lacks, by key. The message says what to do when it fails. */
const gaps = (strings: Readonly<Record<string, string>>, slug: string, glyphsOf: (text: string) => string): Readonly<Record<string, string>> =>
  Object.fromEntries(
    Object.entries(strings)
      .map(([key, text]) => [key, missingFrom(glyphsOf(text), faceNamed(slug).chars).join('')] as const)
      .filter(([, missing]) => missing !== '')
  );

describe('every set string is in its subset (if this fails, the subsets need to be cut again: open an issue)', () => {
  it('the display font carries DISPLAY in the uppercase it is set in', () => {
    expect(gaps(DISPLAY, 'dela-gothic-one', displayGlyphs)).toEqual({});
  });

  // Not an accented vowel: the Á brings the combining acute, and Google's cut keeps every capital that composes with it.
  it('would notice a character the subset lacks', () => {
    expect(gaps({ newHeading: 'Dñ' }, 'dela-gothic-one', displayGlyphs)).toEqual({ newHeading: 'Ñ' });
  });
});

describe('the manifest tells the truth about the files', () => {
  const inflate = (compressed: Uint8Array): Uint8Array => new Uint8Array(brotliDecompressSync(compressed));
  const fileOf = (name: string): Uint8Array => new Uint8Array(readFileSync(new URL(name, FONT_DIR)));

  it.each(manifest.faces.map((face) => [face.slug, face] as const))('%s matches its cmap, axes and size', (_slug, face) => {
    const file = fileOf(face.file);
    const facts = readFontFacts(file, inflate);
    expect(file.byteLength).toBe(face.bytes);
    expect(facts.chars).toBe(face.chars);
    expect(facts.axes).toEqual(face.axes);
  });

  it('Archivo keeps both axes, in the full range', () => {
    expect(readFontFacts(fileOf(faceNamed('archivo').file), inflate).axes).toEqual([
      { tag: 'wght', min: 100, max: 900 },
      { tag: 'wdth', min: 62, max: 125 }
    ]);
  });

  it('holds exactly the requested faces, with no orphan files, under the size line', () => {
    expect(manifest.faces.map(({ slug, preload }) => [slug, preload])).toEqual(fontRequests().map(({ slug, preload }) => [slug, preload]));
    const onDisk = readdirSync(FONT_DIR).filter((name) => name.endsWith('.woff2')).sort();
    expect(onDisk).toEqual(manifest.faces.map((face) => face.file).sort());
    expect(manifest.faces.reduce((sum, face) => sum + face.bytes, 0)).toBeLessThanOrEqual(MAX_FONT_BYTES);
  });

  it('refuses a file that is not WOFF2', () => {
    expect(() => readFontFacts(new Uint8Array(64), inflate)).toThrow('Not a WOFF2 file');
  });
});
