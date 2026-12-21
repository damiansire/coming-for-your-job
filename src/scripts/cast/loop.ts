// The one ticker every spring on the page runs on. It leaves gsap.ticker when nothing is moving.

import { gsap } from '../core/motion';
import { createSpringLoop } from './springs';

export const castLoop = createSpringLoop(gsap.ticker, () => performance.now());
