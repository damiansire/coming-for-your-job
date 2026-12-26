import { describe, expect, it } from 'vitest';
import { createSameFinger, SAME_FINGER_MS } from './same-finger';

describe('somebody who is still touching when the talk ends', () => {
  it('is not choosing anything until they stop for a moment', () => {
    const finger = createSameFinger();
    finger.startsAt(0);
    for (let now = 300; now < 6000; now += 300) expect(finger.isStill(now)).toBe(true);
  });

  it('is choosing after a pause', () => {
    const finger = createSameFinger();
    finger.startsAt(0);
    expect(finger.isStill(SAME_FINGER_MS)).toBe(false);
    expect(finger.isStill(SAME_FINGER_MS + 50)).toBe(false);
  });

  it('keeps waiting for a screen that is still coming up, however much they touch it', () => {
    const finger = createSameFinger();
    finger.startsAt(900);
    expect(finger.isStill(10)).toBe(true);
    expect(finger.isStill(900 + SAME_FINGER_MS - 1)).toBe(true);
  });

  it('is choosing if they never asked for the next line', () => {
    expect(createSameFinger().isStill(10)).toBe(false);
  });
});
