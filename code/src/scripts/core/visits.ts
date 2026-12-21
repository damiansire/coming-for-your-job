// Counts visits with GoatCounter's pixel. Its count.js is not loaded, so no third party code runs here, and it keeps no
// cookies. The talks in public/talks/ carry their own pixel: counting them from here would count them twice.

const COUNTER = 'https://damiansire.goatcounter.com/count';

/**
 * Where the talk is published, and what its paths start with in GoatCounter. GitHub Pages serves it under the same
 * /coming-for-your-job/ as damiansire.com, so its visits and milestones carry their own prefix to be told apart.
 */
const PUBLISHED: ReadonlyMap<string, string> = new Map([
  ['damiansire.com', ''],
  ['www.damiansire.com', ''],
  ['damiansire.github.io', 'github-pages/']
]);

export interface Visit {
  readonly host: string;
  readonly path: string;
  readonly title: string;
  readonly referrer: string;
  /** navigator.webdriver: captures and tests are not visits. */
  readonly isAutomated: boolean;
}

/** Something a visitor got to, counted as a GoatCounter event: how far people get, not how many came. */
export interface Milestone {
  /** Where on the site and what, like coming-for-your-job/beat-12. It is what GoatCounter groups by. */
  readonly name: string;
  readonly title: string;
}

/** The prefix of a visit's paths, or null when it does not count: the dev server, a preview and a test do not. */
function prefixOf({ host, isAutomated }: Pick<Visit, 'host' | 'isAutomated'>): string | null {
  if (isAutomated) return null;
  return PUBLISHED.get(host) ?? null;
}

/** The pixel to ask for, or null when it does not count: the dev server, a preview, a test. */
export function pixelFor(visit: Visit): string | null {
  const prefix = prefixOf(visit);
  if (prefix === null) return null;
  const path = prefix === '' ? visit.path : `/${prefix}${visit.path.replace(/^\//, '')}`;
  return `${COUNTER}?${new URLSearchParams({ p: path, t: visit.title, r: visit.referrer }).toString()}`;
}

/** The same pixel and the same rule as a visit, marked as an event so it is not counted as a page. */
export function milestonePixelFor(visit: Pick<Visit, 'host' | 'isAutomated'>, milestone: Milestone): string | null {
  const prefix = prefixOf(visit);
  if (prefix === null) return null;
  return `${COUNTER}?${new URLSearchParams({ p: `${prefix}${milestone.name}`, t: milestone.title, e: 'true' }).toString()}`;
}

/**
 * Each milestone is sent the first time it is reached in a visit, and never again in it: going back and forward again,
 * or changing the language, says nothing new about how far somebody got. A visit is one load of the page.
 */
export function onFirstReach(send: (milestone: Milestone) => void): (milestone: Milestone) => void {
  const reached = new Set<string>();
  return (milestone) => {
    if (reached.has(milestone.name)) return;
    reached.add(milestone.name);
    send(milestone);
  };
}

export function countVisit(): void {
  const pixel = pixelFor({
    host: location.hostname,
    path: location.pathname,
    title: document.title,
    referrer: document.referrer,
    isAutomated: navigator.webdriver
  });
  if (pixel !== null) new Image().src = pixel;
}

/** Counts a milestone of this visit, once. Off the published site it is only told on the console, to see it work. */
export const countMilestone = onFirstReach((milestone) => {
  const pixel = milestonePixelFor({ host: location.hostname, isAutomated: navigator.webdriver }, milestone);
  if (pixel !== null) new Image().src = pixel;
  else if (import.meta.env.DEV) console.info(`[goatcounter] not counted here: ${milestone.name} · ${milestone.title}`);
});
