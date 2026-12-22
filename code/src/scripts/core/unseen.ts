// The browser stops drawing a tab nobody is looking at, and GSAP's clock stops with it. Whatever has to go on being heard
// needs that clock, so while the tab is hidden a timer moves it.

/** About as often as the screen would, so the keys sound the same and nothing takes a longer step than it is made for. */
export const UNSEEN_TICK_MS = 33;
/**
 * GSAP takes any gap over half a second for a stall and drops it. In a hidden tab a tick may come a second late, and that
 * time did pass. A longer gap is a computer that slept.
 */
const UNSEEN_LAG_MS = 2000;
/** What GSAP does on its own. */
const SEEN_LAG_MS = 500;
const AFTER_LAG_MS = 33;

export interface Clock {
  tick(): void;
  lagSmoothing(threshold: number, adjustedLag: number): void;
}

export interface Page {
  readonly hidden: boolean;
  addEventListener(type: 'visibilitychange', listener: () => void): void;
}

/** Calls back every so many milliseconds until what it returns is called. */
export type Metronome = (beat: () => void, ms: number) => () => void;

/** Beats from a worker. A hidden page's own timers are held to one a second, and the lines would come late. */
const workerMetronome: Metronome = (beat, ms) => {
  const source = URL.createObjectURL(new Blob([`setInterval(() => postMessage(0), ${ms})`], { type: 'text/javascript' }));
  const worker = new Worker(source);
  worker.onmessage = beat;
  return () => {
    worker.terminate();
    URL.revokeObjectURL(source);
  };
};

/** Keeps the clock going while the page is hidden, for as long as isNeeded says so. */
export function keepGoingUnseen(clock: Clock, page: Page, isNeeded: () => boolean, metronome: Metronome = workerMetronome): void {
  let stop: (() => void) | null = null;
  const follow = (): void => {
    stop?.();
    stop = null;
    clock.lagSmoothing(page.hidden ? UNSEEN_LAG_MS : SEEN_LAG_MS, AFTER_LAG_MS);
    if (!page.hidden) return;
    stop = metronome(() => {
      if (isNeeded()) clock.tick();
    }, UNSEEN_TICK_MS);
  };
  page.addEventListener('visibilitychange', follow);
  follow();
}
