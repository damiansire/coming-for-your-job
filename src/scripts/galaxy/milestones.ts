// How far people get in the talk with the galaxy, named the way GoatCounter shows it. Each
// address counts on its own, so the shared one can be told apart from the home page.

import { TALK } from '../../content/galaxy-talk';
import type { Milestone } from '../core/visits';

/** The address the talk answers at, as a name: coming-for-your-job, or home for the root. */
export function placeOf(pathname: string): string {
  return pathname.split('/').filter(Boolean).pop() ?? 'home';
}

/** The star that starts the talk was touched. */
export const playMilestone = (place: string): Milestone => ({ name: `${place}/play`, title: 'Started the talk' });

/** Numbered from 1, like the slides of the talk in /talks/: beat-1 is "Are you awake?". */
export function beatMilestone(place: string, index: number): Milestone {
  const number = index + 1;
  return { name: `${place}/beat-${number}`, title: `${number} · ${TALK[index]?.say.en ?? ''}` };
}

/** The last screen, with "Your turn" and the links. */
export const endMilestone = (place: string): Milestone => ({ name: `${place}/end`, title: 'Got to the end' });
