import type { Lang } from '../../content/galaxy-talk';

/** ?lang= wins over the browser's own language. Anything that is not Spanish reads English. */
export function firstLang(): Lang {
  const asked = new URLSearchParams(location.search).get('lang');
  if (asked === 'es' || asked === 'en') return asked;
  return navigator.language.startsWith('es') ? 'es' : 'en';
}
