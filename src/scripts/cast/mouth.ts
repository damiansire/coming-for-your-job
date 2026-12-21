// His mouth while he talks: an open shape over the drawn line, as wide open as the voice is loud.

import { el, find } from '../core/dom';

/** How far it opens on the loudest word, in rig units. */
const OPEN = 11;
/** Less than this reads as a smudge. */
const SHUT = 0.8;

/** Draws the mouth on him, shut, and gives back what opens it with a level from 0 to 1. */
export function giveMouth(him: ParentNode): (level: number) => void {
  const shape = el(find(him, '.op-face', SVGGElement), 'ellipse', { class: 'ink-over', cx: -25, cy: -180, rx: 11, ry: 0 });
  return (level) => {
    const open = level * OPEN;
    shape.setAttribute('ry', open < SHUT ? '0' : open.toFixed(1));
  };
}
