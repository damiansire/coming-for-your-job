// The addresses the talk with the galaxy answers at, and the title each one has in the tab and in a shared link.
// Both titles of /coming-for-your-job/ were approved by Damián word for word.

import type { Lang } from './galaxy-talk';

export interface Address {
  /** With its slash at the end: it is a folder, and the host would redirect without it. */
  readonly path: string;
  readonly title: Readonly<Record<Lang, string>>;
  /**
   * Made to be shared: whoever comes in comes for the question. It opens with the first message already written and
   * nothing about who wrote it, who signs at the end of the talk.
   */
  readonly isForSharing: boolean;
}

export const HOME: Address = {
  path: '/',
  title: { en: 'Damián Sire · Developer', es: 'Damián Sire · Developer' },
  isForSharing: false
};

export const COMING_FOR_YOUR_JOB: Address = {
  path: '/coming-for-your-job/',
  title: { en: 'AI is coming for your job. Which part?', es: 'La IA te viene a sacar el trabajo. ¿Qué parte?' },
  isForSharing: true
};
