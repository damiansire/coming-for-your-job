// The recorded voices. One line sounds at a time and a new one cuts the last one short, because the talk never waits.
// The browser lets a page sound only after a touch, so the context is made by the first line, which a tap always asks for.

import manifest from '../../content/galaxy-voices.json';
import type { Lang, Speaker } from '../../content/galaxy-talk';
import { publicFolder } from '../core/public-folder';
import { hashBetween } from '../core/seed';
import type { Pace } from './typing';

export interface Clip {
  readonly file: string;
  readonly ms: number;
  /** When each phrase begins, for a line told in pictures. */
  readonly phrases?: readonly number[];
}

const CLIPS: Readonly<Partial<Record<Lang, Readonly<Partial<Record<Speaker, Readonly<Record<string, Clip>>>>>>>> = manifest;

/** The recording of exactly this text by whoever says it, or null when there is none. */
export const clipOf = (lang: Lang, who: Speaker, text: string): Clip | null => CLIPS[lang]?.[who]?.[text] ?? null;

/** Where everything else is heard. */
export interface Mix {
  readonly context: BaseAudioContext;
  readonly out: AudioNode;
}

export interface Voice {
  /** Sounds a clip, each phrase in its turn. onStart runs when it is really heard, and neither runs if another line took over meanwhile. */
  say(clip: Clip, pace: Pace, on: { readonly start: () => void; readonly end: () => void }): void;
  hush(): void;
  /** Gets the sound going. It holds the page for a moment, so it is better done before anything has to move. */
  wake(): void;
  /** Fetches a clip ahead of its tap. */
  warm(clip: Clip): void;
  /** One key of the machine that writes the lines. Silent until the browser lets the page sound. */
  tick(): void;
  /** Under whoever is talking, and out of the meter. Null until the browser lets the page sound. */
  mix(): Mix | null;
  /** How loud it is right now, 0 to 1. Mouths and stars move with it. */
  level(): number;
}

const VOICES = publicFolder('voices');
const FADE_SECONDS = 0.06;
/** A line that waits longer than this for the sound to come back stays in writing: by then it may have been over for minutes. */
export const LATEST_MS = 3000;
/** A phrase is cut this much before its first word, inside the breath, so the word keeps its attack. */
const LEAD_SECONDS = 0.04;
// A speaking voice averages about this much of full scale after the clean-up the clips get when they are recorded.
const SPEAKING_RMS = 0.2;
/** How much of the rest is left while somebody talks, how fast it steps aside and how slowly it comes back. */
const UNDER_VOICE = { level: 0.8, steps: 0.05, returns: 0.3 } as const;

// A key is a click of noise and a short knock under it. Under the voices it drops, or it would chew the words.
const KEY = { seconds: 0.03, clickHz: [2100, 3100], knockHz: [170, 230], alone: 0.16, underVoice: 0.055, apartSeconds: 0.045 } as const;

function strike(context: BaseAudioContext, noise: AudioBuffer, out: AudioNode, count: number, level: number): void {
  const now = context.currentTime;
  const gain = context.createGain();
  gain.gain.setValueAtTime(level, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + KEY.seconds);
  gain.connect(out);
  const click = context.createBufferSource();
  const band = context.createBiquadFilter();
  click.buffer = noise;
  band.type = 'bandpass';
  // No two keys sound the same, and the same letter of the same line always does.
  band.frequency.value = hashBetween(count, KEY.clickHz[0], KEY.clickHz[1]);
  click.connect(band).connect(gain);
  const knock = context.createOscillator();
  knock.frequency.value = hashBetween(count + 0.5, KEY.knockHz[0], KEY.knockHz[1]);
  knock.connect(gain);
  for (const source of [click, knock]) {
    source.start(now);
    source.stop(now + KEY.seconds);
  }
}

function noiseFor(context: BaseAudioContext): AudioBuffer {
  const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * KEY.seconds), context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let index = 0; index < samples.length; index += 1) samples[index] = hashBetween(index, -1, 1);
  return buffer;
}

export function createVoice(): Voice {
  let context: AudioContext | null = null;
  let meter: AnalyserNode | null = null;
  let rest: GainNode | null = null;
  let samples = new Float32Array(0);
  let sounding: { readonly sources: readonly AudioBufferSourceNode[]; readonly gain: GainNode } | null = null;
  // Each line takes a number. One that finds a later number when its audio arrives has missed its turn.
  let turn = 0;
  let noise: AudioBuffer | null = null;
  let struck = 0;
  let lastStrikeAt = 0;
  const files = new Map<string, Promise<ArrayBuffer>>();

  const fetched = (clip: Clip): Promise<ArrayBuffer> => {
    const known = files.get(clip.file);
    if (known !== undefined) return known;
    const bytes = fetch(`${VOICES}${clip.file}`).then((response) => {
      if (!response.ok) throw new Error(`Voice ${clip.file} answered ${response.status}`);
      return response.arrayBuffer();
    });
    files.set(clip.file, bytes);
    // A failed fetch may work the next time the line comes round.
    bytes.catch(() => files.delete(clip.file));
    return bytes;
  };

  const wake = (): { readonly context: AudioContext; readonly meter: AnalyserNode } => {
    if (context === null || meter === null) {
      context = new AudioContext();
      meter = context.createAnalyser();
      meter.fftSize = 1024;
      samples = new Float32Array(meter.fftSize);
      meter.connect(context.destination);
      rest = context.createGain();
      rest.connect(context.destination);
    }
    // A call or a locked screen stops the sound, and an iPhone does not call that "suspended" but "interrupted".
    if (context.state !== 'running') context.resume().catch((error: unknown) => console.debug('The sound is still stopped', error));
    return { context, meter };
  };

  const stepAside = (isTalking: boolean): void => {
    if (context === null) return;
    rest?.gain.setTargetAtTime(isTalking ? UNDER_VOICE.level : 1, context.currentTime, isTalking ? UNDER_VOICE.steps : UNDER_VOICE.returns);
  };

  const hush = (): void => {
    turn += 1;
    if (sounding === null || context === null) return;
    const { sources, gain } = sounding;
    sounding = null;
    stepAside(false);
    gain.gain.setTargetAtTime(0, context.currentTime, FADE_SECONDS / 3);
    for (const source of sources) {
      source.onended = null;
      // Nothing fades while the clock is stopped, and what is left would be heard when it moves again.
      source.stop(context.currentTime + (context.state === 'running' ? FADE_SECONDS : 0));
    }
  };

  return {
    say(clip, pace, on) {
      hush();
      const mine = turn;
      const play = async (): Promise<void> => {
        const woken = wake();
        // Decoding empties the buffer it is given, and the line may be said again.
        const audio = await woken.context.decodeAudioData((await fetched(clip)).slice(0));
        if (mine !== turn) return;
        // The last thing before it starts, or the sound may be stopped while the line is on its way.
        const askedAt = performance.now();
        if (woken.context.state !== 'running') await woken.context.resume();
        if (mine !== turn || performance.now() - askedAt > LATEST_MS) return;
        const gain = woken.context.createGain();
        gain.connect(woken.meter);
        const now = woken.context.currentTime + LEAD_SECONDS;
        let cut = 0;
        const sources = pace.spoken.map((ms, index) => {
          const source = woken.context.createBufferSource();
          const lead = index === 0 ? 0 : LEAD_SECONDS;
          const isLast = index === pace.spoken.length - 1;
          source.buffer = audio;
          source.connect(gain);
          // The last one runs to the end of the file, whatever the rounding said.
          if (isLast) source.start(now + (pace.starts[index] ?? 0) / 1000 - lead, cut - lead);
          else source.start(now + (pace.starts[index] ?? 0) / 1000 - lead, cut - lead, ms / 1000);
          cut += ms / 1000;
          return source;
        });
        const last = sources.at(-1);
        if (last !== undefined) {
          last.onended = () => {
            sounding = null;
            stepAside(false);
            on.end();
          };
        }
        sounding = { sources, gain };
        stepAside(true);
        on.start();
      };
      play().catch((error: unknown) => {
        console.error(error);
        // The talk goes on in writing.
        if (mine !== turn) return;
        on.start();
        on.end();
      });
    },
    hush,
    wake() {
      // Where a browser has no sound the talk goes on in writing.
      if ('AudioContext' in window) wake();
    },
    warm(clip) {
      fetched(clip).catch((error: unknown) => console.error(error));
    },
    tick() {
      if (context === null || context.state !== 'running') return;
      const now = context.currentTime;
      if (now - lastStrikeAt < KEY.apartSeconds) return;
      lastStrikeAt = now;
      struck += 1;
      noise ??= noiseFor(context);
      // Straight out, past the meter: his mouth follows the voice, not the keys.
      strike(context, noise, context.destination, struck, sounding === null ? KEY.alone : KEY.underVoice);
    },
    mix: () => (context === null || rest === null || context.state !== 'running' ? null : { context, out: rest }),
    level() {
      if (sounding === null || meter === null) return 0;
      meter.getFloatTimeDomainData(samples);
      let sum = 0;
      for (const sample of samples) sum += sample * sample;
      return Math.min(1, Math.sqrt(sum / samples.length) / SPEAKING_RMS);
    }
  };
}
