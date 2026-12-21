// Everything that animates hangs off this module: one GSAP, one matchMedia and one Press state.

import { gsap } from 'gsap';

export { gsap };

// ---------- matchMedia branches ----------

const CONDITIONS = {
  moving: '(prefers-reduced-motion: no-preference)',
  still: '(prefers-reduced-motion: reduce)',
  desktop: '(min-width: 1000px)',
  phone: '(max-width: 699px)',
  fine: '(pointer: fine)'
} as const;

export type MotionBranch = Readonly<Record<keyof typeof CONDITIONS, boolean>>;
type BranchSetup = (branch: MotionBranch) => void | (() => void);

/**
 * Runs setup now and again whenever a condition flips, inside gsap.context so every tween it created is reverted first. Return a cleanup for anything GSAP does not own.
 */
export function onMotionBranch(setup: BranchSetup): () => void {
  const media = gsap.matchMedia();
  media.add(CONDITIONS, (context) => {
    const met = context.conditions;
    return setup({
      moving: met?.['moving'] === true,
      still: met?.['still'] === true,
      desktop: met?.['desktop'] === true,
      phone: met?.['phone'] === true,
      fine: met?.['fine'] === true
    });
  });
  return () => media.revert();
}

export function prefersReducedMotion(): boolean {
  return matchMedia(CONDITIONS.still).matches;
}

// ---------- Press: running or stopped (G15) ----------

type PressListener = (running: boolean) => void;

let pressRunning = true;
const pressListeners = new Set<PressListener>();

export function isPressRunning(): boolean {
  return pressRunning;
}

/** Sets the Press state, reflects it on <html data-press> for CSS and tells every subscriber. */
export function setPress(running: boolean): void {
  if (running === pressRunning) return;
  pressRunning = running;
  if (typeof document !== 'undefined') document.documentElement.dataset['press'] = running ? 'running' : 'stopped';
  for (const listener of pressListeners) listener(running);
}

export function togglePress(): void {
  setPress(!pressRunning);
}

/** Life loops subscribe here. Called on every change, not on subscribe. Returns the unsubscribe. */
export function onPress(listener: PressListener): () => void {
  pressListeners.add(listener);
  return () => pressListeners.delete(listener);
}
