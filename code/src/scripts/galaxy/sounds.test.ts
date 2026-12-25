import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { recordedAs } from '../../content/galaxy-sounds';
import { ASK_AGAIN_MS, createSounds } from './sounds';

describe('a recording that cannot be fetched', () => {
  const asked = vi.fn(() => Promise.resolve(new Response(null, { status: 404 })));
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('fetch', asked);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    asked.mockClear();
  });

  it('is not asked for again on every frame, only after a while', async () => {
    const sounds = createSounds(() => null);
    const { takes } = recordedAs('wind');
    for (let frame = 0; frame < 60; frame += 1) {
      sounds.warm([{ sound: 'wind' }]);
      await vi.advanceTimersByTimeAsync(16);
    }
    expect(asked).toHaveBeenCalledTimes(takes);
    await vi.advanceTimersByTimeAsync(ASK_AGAIN_MS);
    sounds.warm([{ sound: 'wind' }]);
    expect(asked).toHaveBeenCalledTimes(takes * 2);
  });
});
