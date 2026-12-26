// Everything they tell, acted out. One file for each place of the talk.

import type { Picture } from '../../../content/galaxy-talk';
import { ALOFT } from './aloft';
import { BACK } from './back';
import { CHAIR } from './chair';
import { DEEP } from './deep';
import { DUSK } from './dusk';
import { HIGH } from './high';
import { HOME } from './home';
import { LATE } from './late';
import { MOTHER } from './mom';
import type { Scene } from './pen';
import { STORM } from './storm';
import { WANTS } from './wants';

/** One for every picture they can ask for. */
export const STAGED: Readonly<Record<Picture, Scene>> = { ...HOME, ...ALOFT, ...DEEP, ...MOTHER, ...STORM, ...WANTS, ...HIGH, ...DUSK, ...CHAIR, ...BACK, ...LATE };
