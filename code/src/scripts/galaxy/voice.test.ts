import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createVoice, LATEST_MS } from './voice';
import type { Pace } from './typing';

/** As much of a sound card as it takes to wake it up. */
class FakeContext {
  static last: FakeContext | null = null;
  state = 'running';
  currentTime = 0;
  sources = 0;
  stopped = vi.fn();
  destination = {};
  resume = vi.fn(() => Promise.resolve());
  constructor() {
    FakeContext.last = this;
  }
  createAnalyser(): object {
    return { fftSize: 0, connect: vi.fn() };
  }
  createGain(): object {
    return { gain: { setTargetAtTime: vi.fn() }, connect: vi.fn() };
  }
  createBufferSource(): object {
    this.sources += 1;
    return { connect: vi.fn(), start: vi.fn(), stop: this.stopped };
  }
  decodeAudioData(): Promise<object> {
    return Promise.resolve({});
  }
}

const CLIP = { file: 'line.mp3', ms: 1000 };
const PACE: Pace = { ms: 1000, starts: [0], spoken: [1000] };
/** Long enough for everything that is ready to happen. */
const aMoment = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 20));

describe('the sound of the page', () => {
  beforeEach(() => {
    FakeContext.last = null;
    vi.stubGlobal('window', { AudioContext: FakeContext });
    vi.stubGlobal('AudioContext', FakeContext);
    vi.stubGlobal('fetch', () => Promise.resolve(new Response(new ArrayBuffer(8))));
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  /** A line asked for while the phone has the sound, and the way to give it back. */
  const askWhileStopped = (on: { start: () => void; end: () => void }): { readonly context: FakeContext; readonly giveBack: () => void } => {
    const voice = createVoice();
    voice.wake();
    const context = FakeContext.last;
    if (context === null) throw new Error('Nothing was woken up');
    let giveBack = (): void => undefined;
    context.state = 'interrupted';
    const isBack = new Promise<void>((resolve) => (giveBack = resolve));
    context.resume.mockReturnValue(isBack.then(() => void (context.state = 'running')));
    voice.say(CLIP, PACE, on);
    return { context, giveBack: () => giveBack() };
  };

  it('does not start a line on a clock that is not moving', async () => {
    const start = vi.fn();
    const { context, giveBack } = askWhileStopped({ start, end: vi.fn() });
    await aMoment();
    expect(context.sources).toBe(0);
    giveBack();
    await aMoment();
    expect(context.sources).toBe(1);
    expect(start).toHaveBeenCalledTimes(1);
  });

  it('does not start it either when the sound is stopped while the line is on its way', async () => {
    const voice = createVoice();
    voice.wake();
    const context = FakeContext.last;
    if (context === null) throw new Error('Nothing was woken up');
    context.decodeAudioData = () => {
      context.state = 'interrupted';
      context.resume.mockReturnValue(new Promise(() => undefined));
      return Promise.resolve({});
    };
    voice.say(CLIP, PACE, { start: vi.fn(), end: vi.fn() });
    await aMoment();
    expect(context.sources).toBe(0);
  });

  it('leaves nothing of a line to be heard later if it is hushed meanwhile', async () => {
    const voice = createVoice();
    voice.say(CLIP, PACE, { start: vi.fn(), end: vi.fn() });
    await aMoment();
    const context = FakeContext.last;
    if (context === null) throw new Error('Nothing was woken up');
    context.currentTime = 2;
    context.state = 'interrupted';
    voice.hush();
    expect(context.stopped.mock.calls).toEqual([[2]]);
  });

  it('leaves in writing a line that is long over when the sound comes back', async () => {
    const start = vi.fn();
    const { context, giveBack } = askWhileStopped({ start, end: vi.fn() });
    await aMoment();
    const later = performance.now() + LATEST_MS;
    vi.spyOn(performance, 'now').mockReturnValue(later);
    giveBack();
    await aMoment();
    expect(context.sources).toBe(0);
    expect(start).not.toHaveBeenCalled();
  });

  it.each(['suspended', 'interrupted'])('comes back at the next touch after a phone leaves it %s', (state) => {
    const voice = createVoice();
    voice.wake();
    const context = FakeContext.last;
    if (context === null) throw new Error('Nothing was woken up');
    expect(context.resume).not.toHaveBeenCalled();
    context.state = state;
    expect(voice.mix()).toBeNull();
    voice.wake();
    expect(context.resume).toHaveBeenCalledTimes(1);
    expect(FakeContext.last).toBe(context);
  });

  it('is not started by a key that types on its own, before anybody touches anything', () => {
    createVoice().tick();
    expect(FakeContext.last).toBeNull();
  });

  it('leaves the talk in writing where there is none', async () => {
    vi.stubGlobal('window', {});
    const voice = createVoice();
    expect(() => voice.wake()).not.toThrow();
    expect(voice.mix()).toBeNull();
    vi.stubGlobal('AudioContext', undefined);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const start = vi.fn();
    const end = vi.fn();
    voice.say(CLIP, PACE, { start, end });
    await aMoment();
    expect(start).toHaveBeenCalledTimes(1);
    expect(end).toHaveBeenCalledTimes(1);
  });
});
