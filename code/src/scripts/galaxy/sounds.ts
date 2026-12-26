// Plays what things sound like. One whose recording has not come yet is left out: a knock heard late is worse than none.

import { recordedAs, soundFile, type Sound } from '../../content/galaxy-sounds';
import { publicFolder } from '../core/public-folder';
import { hash, hashBetween } from '../core/seed';
import { between, type Cue, type Heard } from './theatre/heard';
import type { Mix } from './voice';

export interface Sounds {
  /** Fetches what is about to be heard. */
  warm(heard: readonly Heard[]): void;
  play(heard: Heard): void;
  /** Plays what a picture sounds like from one moment of it to the next. */
  follow(heard: readonly Cue[], from: number, to: number): void;
  /** What is still sounding goes with the picture it was in. */
  fade(): void;
  /** The wind, from 0, when there is none, to 1. */
  blow(force: number): void;
}

const FOLDER = publicFolder('sounds');
/** How much higher or lower something may sound when it happens again. */
const DRIFT = 0.04;
const FADE_SECONDS = 0.25;
/** One that could not be fetched is not asked for again before this. The wind is wanted on every frame. */
export const ASK_AGAIN_MS = 8000;
/**
 * The stronger the wind, the higher it sounds. It follows what it is told within a moment, so a frame that comes late is not
 * heard. Its recording is the same at both ends of the loop, some way in from where the file begins.
 */
const WIND = { hz: [240, 2600], follows: 0.1, dies: 0.8, loop: { start: 0.15, seconds: 8 } } as const;

/** Any of its recordings but the last one, with luck from 0 to 1. */
export function anotherTake(takes: number, last: number | null, luck: number): number {
  if (last === null || takes === 1) return Math.floor(luck * takes);
  return (last + 1 + Math.floor(luck * (takes - 1))) % takes;
}

export function createSounds(mix: () => Mix | null): Sounds {
  const recordings = new Map<string, AudioBuffer>();
  const asked = new Set<string>();
  const lastTakes = new Map<Sound, number>();
  const sounding = new Set<{ readonly source: AudioBufferSourceNode; readonly gain: GainNode }>();
  let wind: { readonly source: AudioBufferSourceNode; readonly gain: GainNode; readonly tone: BiquadFilterNode } | null = null;
  let played = 0;
  /** Reading a file needs a context, and this kind does not have to wait for a touch. */
  let reader: OfflineAudioContext | null = null;

  const ask = (file: string): void => {
    if (asked.has(file)) return;
    asked.add(file);
    const come = async (): Promise<void> => {
      const answer = await fetch(`${FOLDER}${file}`);
      if (!answer.ok) throw new Error(`Sound ${file} answered ${answer.status}`);
      reader ??= new OfflineAudioContext(1, 1, 44100);
      recordings.set(file, await reader.decodeAudioData(await answer.arrayBuffer()));
    };
    come().catch((error: unknown) => {
      console.error(error);
      // It may come later.
      setTimeout(() => asked.delete(file), ASK_AGAIN_MS);
    });
  };

  const play = ({ sound, take, level = 1, rate = 1 }: Heard): void => {
    const now = mix();
    if (now === null) return;
    const { takes, level: usual, isTuned = false } = recordedAs(sound);
    played += 1;
    const which = take ?? anotherTake(takes, lastTakes.get(sound) ?? null, hash(played));
    const recording = recordings.get(soundFile(sound, which));
    if (recording === undefined) {
      ask(soundFile(sound, which));
      return;
    }
    lastTakes.set(sound, which);
    const source = now.context.createBufferSource();
    const gain = now.context.createGain();
    source.buffer = recording;
    source.playbackRate.value = isTuned ? rate : rate * hashBetween(played, 1 - DRIFT, 1 + DRIFT);
    gain.gain.value = usual * level;
    source.connect(gain).connect(now.out);
    const one = { source, gain };
    sounding.add(one);
    source.onended = () => {
      sounding.delete(one);
      gain.disconnect();
    };
    source.start();
  };

  const startTheWind = ({ context, out }: Mix): typeof wind => {
    const recording = recordings.get(soundFile('wind', 0));
    if (recording === undefined) {
      ask(soundFile('wind', 0));
      return null;
    }
    const source = context.createBufferSource();
    const tone = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = recording;
    source.loop = true;
    source.loopStart = WIND.loop.start;
    source.loopEnd = WIND.loop.start + WIND.loop.seconds;
    tone.type = 'lowpass';
    tone.frequency.value = WIND.hz[0];
    gain.gain.value = 0;
    source.connect(tone).connect(gain).connect(out);
    played += 1;
    source.start(0, WIND.loop.start + hash(played) * WIND.loop.seconds);
    return { source, gain, tone };
  };

  return {
    warm(heard) {
      for (const { sound, take } of heard) {
        if (take !== undefined) ask(soundFile(sound, take));
        else for (let one = 0; one < recordedAs(sound).takes; one += 1) ask(soundFile(sound, one));
      }
    },
    play,
    follow(heard, from, to) {
      for (const one of between(heard, from, to)) play(one);
    },
    fade() {
      for (const { source, gain } of sounding) {
        // By their own clock: a phone may have stopped the sound, and they have to be gone when it comes back.
        const { currentTime, state } = source.context;
        gain.gain.setTargetAtTime(0, currentTime, FADE_SECONDS / 4);
        // While that clock is stopped nothing fades: what is left would be heard later, over something else.
        source.stop(currentTime + (state === 'running' ? FADE_SECONDS : 0));
      }
      sounding.clear();
    },
    blow(force) {
      const now = wind === null && force > 0 ? mix() : null;
      if (now !== null) wind = startTheWind(now);
      if (wind === null) return;
      const { currentTime, state } = wind.source.context;
      wind.gain.gain.setTargetAtTime(Math.max(0, force) * recordedAs('wind').level, currentTime, WIND.follows);
      wind.tone.frequency.setTargetAtTime(WIND.hz[0] * (WIND.hz[1] / WIND.hz[0]) ** force, currentTime, WIND.follows);
      if (force > 0) return;
      wind.source.stop(currentTime + (state === 'running' ? WIND.dies : 0));
      wind = null;
    }
  };
}
