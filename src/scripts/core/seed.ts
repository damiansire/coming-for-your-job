// Seeded pseudo random numbers. Shared by Astro frontmatter and the browser, so anything generated
// at build matches what a script would regenerate, and every build prints the same page.

/** Deterministic value in [0, 1) for an integer or float key. */
export function hash(key: number): number {
  const x = Math.sin(key * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** Deterministic value in [min, max). */
export function hashBetween(key: number, min: number, max: number): number {
  return min + hash(key) * (max - min);
}
