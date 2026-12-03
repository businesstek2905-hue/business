import { presentAt } from "./presentationClock";
import { PlaybackOptions } from "./types";
export type ScalePlaybackOptions = {
  speed: () => number;
  onNote: (index: number) => void;
  onScheduledNote?: (index: number, seconds: number) => void;
  signal: AbortSignal;
  noteDurations?: readonly number[];
  loop?: boolean;
  sustainTogether?: boolean;
  sustainGroupSize?: number;
};
export const scaleTiming = (speed: number) => {
  const spacing = 2.04 / Math.max(1, Math.min(3, speed));
  return { spacing, maxDuration: spacing + 0.2 };
};
export async function runScaleSequence(
  frequencies: readonly number[],
  options: ScalePlaybackOptions,
  play: (
    hz: number,
    timing: PlaybackOptions,
    onStart: (presentationTime?: number) => void,
  ) => Promise<void>,
  active: () => boolean,
) {
  const pending = new Set<Promise<void>>();
  let nextOnset = options.noteDurations ? performance.now() + 100 : undefined;
  for (
    let i = 0;
    frequencies.length > 0 && (options.loop || i < frequencies.length);
    i++
  ) {
    const noteIndex = i % frequencies.length;
    if (options.signal.aborted || !active()) break;
    const tempo = Math.max(1, Math.min(3, options.speed()));
    const normal = scaleTiming(tempo);
    const duration = options.noteDurations?.[noteIndex];
    const spacing = duration === undefined ? (options.sustainTogether ? 1.5 / tempo : normal.spacing) : duration / tempo;
    if(duration!==undefined)options.onScheduledNote?.(noteIndex,spacing);
    const groupSize = options.sustainGroupSize ?? frequencies.length;
    const maxDuration = options.sustainTogether
      ? (groupSize - (noteIndex % groupSize) - 1) * spacing + 1.5 / tempo
      : duration === undefined ? normal.maxDuration : spacing;
    let resolve!: () => void, reject!: (error: unknown) => void;
    const started = new Promise<void>((yes, no) => {
      resolve = yes;
      reject = no;
    });
    const playing = play(frequencies[noteIndex]!, { scheduledAt: nextOnset, maxDuration, minDuration: options.sustainTogether ? maxDuration : undefined, releaseSeconds: options.sustainTogether ? 0.9 : undefined, tailSeconds: options.sustainTogether ? 0.65 : undefined }, (presentationTime) => {
      presentAt(presentationTime, options.signal, () => {
        if (active()) options.onNote(noteIndex);
      });
      resolve();
    });
    void playing.then(resolve, reject);
    pending.add(playing);
    void playing.then(
      () => pending.delete(playing),
      () => pending.delete(playing),
    );
    await started;
    if (nextOnset !== undefined) nextOnset += spacing * 1000;
    if (options.loop || i < frequencies.length - 1)
      await new Promise<void>((done) => {
        if (options.signal.aborted) return done();
        const finish = () => {
          clearTimeout(timer);
          options.signal.removeEventListener("abort", finish);
          done();
        };
        const timer = setTimeout(finish, nextOnset === undefined ? spacing * 1000 : Math.max(0, nextOnset - performance.now() - 100));
        options.signal.addEventListener("abort", finish, { once: true });
      });
  }
  await Promise.all(pending);
}
