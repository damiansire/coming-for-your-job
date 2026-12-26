// Single source for every string set in a subset font. Headings render from these constants, and
// the self-hosted subsets are cut from them. fonts.test.ts fails when a string here has a character
// the downloaded file lacks, so a new heading cannot fall back silently.

import type { Lang } from './galaxy-talk';

export const LINKS = {
  linkedin: 'https://www.linkedin.com/in/damiansire/',
  feedback: 'https://github.com/damiansire/coming-for-your-job/issues',
  /** The form, already titled, where anyone can post what they would keep doing. Both are in .github/. */
  posterity: {
    en: 'https://github.com/damiansire/coming-for-your-job/issues/new?template=what-i-want-to-build.yml',
    es: 'https://github.com/damiansire/coming-for-your-job/issues/new?template=mis-ganas.yml'
  },
  youtube: 'https://www.youtube.com/@DamianSireDesarrollo'
} as const;

/** The last thing the stars write, in the display face. */
export const DISPLAY: Readonly<Record<Lang, string>> = {
  en: 'AND YOU?',
  es: '¿Y VOS?'
};

const uniqueChars = (text: string): string => Array.from(new Set(text)).sort().join('');

/** Dela headings are set with text-transform, so what the font must carry is the uppercase form. */
export const displayGlyphs = (text: string): string => text.toUpperCase();

export interface FontRequest {
  /** The file name in public/fonts, without the extension. */
  readonly slug: string;
  readonly family: string;
  /** The value of Google Fonts' family= parameter. */
  readonly query: string;
  /** The characters to cut for. Null takes Google's own latin file, for text too open to list. */
  readonly text: string | null;
  /** Painted on the first screen, so worth fetching before the stylesheet has been applied. */
  readonly preload: boolean;
}

/** One request gives one file: what the subsets are cut from, the only thing that talks to Google. */
export const fontRequests = (): readonly FontRequest[] => [
  {
    slug: 'dela-gothic-one',
    family: 'Dela Gothic One',
    query: 'Dela Gothic One',
    text: uniqueChars(displayGlyphs(Object.values(DISPLAY).join(''))),
    // Only the stars set it, on the last screen. stage.ts asks for it.
    preload: false
  },
  { slug: 'archivo', family: 'Archivo', query: 'Archivo:wdth,wght@62..125,100..900', text: null, preload: true },
  { slug: 'ibm-plex-mono-500', family: 'IBM Plex Mono', query: 'IBM Plex Mono:wght@500', text: null, preload: true }
];
