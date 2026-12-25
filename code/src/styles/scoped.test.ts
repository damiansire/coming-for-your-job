import { describe, expect, it } from 'vitest';

const COMPONENTS: Readonly<Record<string, string>> = import.meta.glob('../**/*.astro', { query: '?raw', import: 'default', eager: true });
const styles = Object.entries(COMPONENTS).flatMap(([file, source]) => Array.from(source.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g), ([, css = '']) => [file, css] as const));

/** The lines with a :global() inside another pair of brackets. Astro leaves those as they are, and a browser drops what it does not know. */
function uncompiled(css: string): readonly string[] {
  const bare = css.replace(/\/\*[\s\S]*?\*\//g, '');
  let depth = 0;
  return Array.from(bare.matchAll(/:global\(|[()]/g)).flatMap(({ 0: token, index = 0 }) => {
    const isInside = token === ':global(' && depth > 0;
    depth += token === ')' ? -1 : 1;
    return isInside ? [bare.slice(bare.lastIndexOf('\n', index) + 1).split('\n', 1).join('').trim()] : [];
  });
}

describe('a :global() that Astro would not compile', () => {
  it('is in no component', () => {
    expect(styles.length).toBeGreaterThan(0);
    expect(styles.flatMap(([file, css]) => uncompiled(css).map((line) => `${file}: ${line}`))).toEqual([]);
  });

  it('would be noticed, and one that it compiles would not', () => {
    expect(uncompiled('.a :is(.b, .c :global(.d)) { color: red; }')).toHaveLength(1);
    expect(uncompiled('.a:not(:global(.d)) { color: red; }')).toHaveLength(1);
    expect(uncompiled('/* :is(:global(.d)) */ @media (min-width: 1px) { .a:is(.b) :global(.d:not(.e, .f)) .g { color: red; } }')).toEqual([]);
  });
});
