// Everything he tells, acted out. One file for each place of the talk.

import type { Picture } from '../../../content/galaxy-talk';
import { ALOFT } from './aloft';
import { BACK } from './back';
import { DEEP } from './deep';
import { DUSK } from './dusk';
import { HIGH } from './high';
import { HOME } from './home';
import type { Scene } from './pen';
import { STORM } from './storm';
import { WANTS } from './wants';

export const STAGED: Readonly<Record<Picture, Scene>> = { ...HOME, ...ALOFT, ...DEEP, ...STORM, ...WANTS, ...HIGH, ...DUSK, ...BACK };
