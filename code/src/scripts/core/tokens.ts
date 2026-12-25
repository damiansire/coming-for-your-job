// Canvas cannot read CSS variables, so canvas code reads the tokens here, once, and tokens.css stays
// the only place that decides a colour.

const TOKEN_NAMES = ['blue', 'orange', 'over', 'paper', 'canary', 'on-blue-2', 'night', 'deep', 'storm', 'high', 'dusk', 'office', 'evening'] as const;

export type TokenName = (typeof TOKEN_NAMES)[number];
export type Tokens = Readonly<Record<TokenName, string>>;

let cached: Tokens | null = null;

export function tokens(): Tokens {
  if (cached !== null) return cached;
  const style = getComputedStyle(document.documentElement);
  const read = (name: TokenName): string => style.getPropertyValue(`--${name}`).trim();
  cached = {
    blue: read('blue'),
    orange: read('orange'),
    over: read('over'),
    paper: read('paper'),
    canary: read('canary'),
    'on-blue-2': read('on-blue-2'),
    night: read('night'),
    deep: read('deep'),
    storm: read('storm'),
    high: read('high'),
    dusk: read('dusk'),
    office: read('office'),
    evening: read('evening')
  };
  return cached;
}
