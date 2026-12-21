import { describe, expect, it } from 'vitest';
import { impulseAt } from './impact';

describe('impulseAt', () => {
  it('pushes away from the blow', () => {
    expect(impulseAt(-100, -150, 1).rot).toBeGreaterThan(0);
    expect(impulseAt(100, -150, 1).rot).toBeLessThan(0);
  });

  it('a near blow hits harder than a far one, and a very far one still registers', () => {
    const near = impulseAt(40, -150, 1);
    const far = impulseAt(600, -150, 1);
    const miles = impulseAt(50000, -150, 1);
    expect(Math.abs(near.rot)).toBeGreaterThan(Math.abs(far.rot));
    expect(Math.abs(miles.rot)).toBeGreaterThan(0);
  });

  it('scales with force', () => {
    expect(impulseAt(50, -150, 2).sq).toBeCloseTo(impulseAt(50, -150, 1).sq * 2);
  });
});
