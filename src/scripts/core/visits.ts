// Counts visits with GoatCounter's pixel. Its count.js is not loaded, so no third party code runs here, and it keeps no
// cookies. The talks in public/talks/ carry their own pixel: counting them from here would count them twice.

const COUNTER = 'https://damiansire.goatcounter.com/count';
const PUBLISHED = new Set(['damiansire.com', 'www.damiansire.com']);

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

/** Whether a visit is one to count: the dev server, a preview and a test are not. */
const counts = ({ host, isAutomated }: Pick<Visit, 'host' | 'isAutomated'>): boolean => PUBLISHED.has(host) && !isAutomated;

/** The pixel to ask for, or null when it does not count: the dev server, a preview, a test. */
export function pixelFor(visit: Visit): string | null {
  if (!counts(visit)) return null;
  return `${COUNTER}?${new URLSearchParams({ p: visit.path, t: visit.title, r: visit.referrer }).toString()}`;
}

/** The same pixel and the same rule as a visit, marked as an event so it is not counted as a page. */
export function milestonePixelFor(visit: Pick<Visit, 'host' | 'isAutomated'>, milestone: Milestone): string | null {
  if (!counts(visit)) return null;
  return `${COUNTER}?${new URLSearchParams({ p: milestone.name, t: milestone.title, e: 'true' }).toString()}`;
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
