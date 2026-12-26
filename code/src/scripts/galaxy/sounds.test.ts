import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { recordedAs } from '../../content/galaxy-sounds';
import { ASK_AGAIN_MS, createSounds } from './sounds';

describe('what is sounding when a phone stops the sound', () => {
  const stopped = vi.fn();
  const node = (more: object = {}): object => {
    const one = { connect: (next: unknown) => next, disconnect: vi.fn(), gain: { value: 0, setTargetAtTime: vi.fn() }, ...more };
    return one;
  };
  beforeEach(() => {
    vi.stubGlobal('fetch', () => Promise.resolve(new Response(new ArrayBuffer(8))));
    vi.stubGlobal('OfflineAudioContext', class {
      decodeAudioData(): Promise<object> {
        return Promise.resolve({});
      }
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    stopped.mockClear();
  });

  /** A clock at two seconds, that moves until somebody says otherwise. */
  const card = (): { readonly context: { state: string }; readonly sounds: ReturnType<typeof createSounds> } => {
    const context = {
      state: 'running',
      currentTime: 2,
      createGain: () => node(),
      createBiquadFilter: () => node({ frequency: { value: 0, setTargetAtTime: vi.fn() } }),
      createBufferSource: (): object => node({ context, playbackRate: { value: 1 }, start: vi.fn(), stop: stopped })
    };
    const sounds = createSounds(() => (context.state === 'running' ? { context: context as unknown as AudioContext, out: node() as AudioNode } : null));
    return { context, sounds };
  };

  it('ends there and then, so nothing of it is heard when the sound comes back', async () => {
    const { context, sounds } = card();
    sounds.warm([{ sound: 'clock' }]);
    await new Promise((resolve) => setTimeout(resolve, 20));
    sounds.play({ sound: 'clock' });
    context.state = 'interrupted';
    sounds.fade();
    expect(stopped.mock.calls).toEqual([[2]]);
  });

  it('is so with the wind too, which goes round and round until somebody ends it', async () => {
    const { context, sounds } = card();
    sounds.blow(0.5);
    await new Promise((resolve) => setTimeout(resolve, 20));
    sounds.blow(0.5);
    context.state = 'interrupted';
    sounds.blow(0);
    expect(stopped.mock.calls).toEqual([[2]]);
  });

  it('fades as always while the sound is on', async () => {
    const { sounds } = card();
    sounds.warm([{ sound: 'clock' }]);
    await new Promise((resolve) => setTimeout(resolve, 20));
    sounds.play({ sound: 'clock' });
    sounds.fade();
    expect(stopped.mock.calls[0]?.[0]).toBeGreaterThan(2);
  });
});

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
