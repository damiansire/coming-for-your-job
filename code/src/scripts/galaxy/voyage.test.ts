import { describe, expect, it, vi } from 'vitest';
import { createVoyage, type Route } from './voyage';

const route = (): Route => ({ seconds: 0.05, blows: [], paint: vi.fn(), relay: vi.fn(), end: vi.fn() });

describe('going back before leaving', () => {
  it('does what was asked for at once, and never arrives', async () => {
    const voyage = createVoyage(() => null);
    const arrived = vi.fn();
    const then = vi.fn();
    voyage.leave(route(), arrived);
    voyage.turnBack(then);
    expect(then).toHaveBeenCalledTimes(1);
    await new Promise((resolve) => setTimeout(resolve, 250));
    expect(arrived).not.toHaveBeenCalled();
    voyage.stop();
  });

  it('is nothing at all when nobody is on the way', () => {
    const then = vi.fn();
    createVoyage(() => null).turnBack(then);
    expect(then).not.toHaveBeenCalled();
  });
});
