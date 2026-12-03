import { IntervalPair } from "./intervals";
export type StudyStep = {
  pair: IntervalPair;
  pairIndex: number;
  repetition: 1 | 2 | 3 | 4;
  voice: "lower" | "upper" | "together";
  midi: number;
};
export function studyPlan(
  pairs: readonly IntervalPair[],
  from = 0,
): StudyStep[] {
  return pairs.flatMap((pair, pairIndex) => {
    if (pairIndex < from) return [];
    const steps: StudyStep[] = [];
    for (const repetition of [1, 2, 3] as const) {
      steps.push({
        pair,
        pairIndex,
        repetition,
        voice: "lower",
        midi: pair.midis[0],
      });
      steps.push({
        pair,
        pairIndex,
        repetition,
        voice: "upper",
        midi: pair.midis[1],
      });
    }
    steps.push({
      pair,
      pairIndex,
      repetition: 4,
      voice: "together",
      midi: pair.midis[0],
    });
    return steps;
  });
}
export async function runStudy(
  steps: readonly StudyStep[],
  play: (step: StudyStep) => Promise<void>,
  onStep: (step: StudyStep) => void,
  signal: AbortSignal,
  gap: (milliseconds: number, signal: AbortSignal) => Promise<void> = studyGap,
) {
  for (const step of steps) {
    if (signal.aborted) return false;
    onStep(step);
    await play(step);
    if (signal.aborted) return false;
    await gap(step.voice === "lower" ? 350 : 750, signal);
  }
  return !signal.aborted;
}
export function studyGap(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve) => {
    if (signal.aborted) return resolve();
    const finish = () => {
      clearTimeout(timer);
      signal.removeEventListener("abort", finish);
      resolve();
    };
    const timer = setTimeout(finish, ms);
    signal.addEventListener("abort", finish, { once: true });
  });
}

export function studyTiming(speed: number) {
  const tempo = Math.max(1, Math.min(3, speed));
  return {
    tempo,
    maxDuration: tempo === 1 ? undefined : Math.max(0.65, 3 / tempo),
  };
}
