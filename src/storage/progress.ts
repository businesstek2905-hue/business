import { Triad } from "../engine/triads";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Track, Verdict, PitchComparisonMode } from "../engine/exercise";
import { IntervalPair } from "../engine/intervals";
import { midiToHz } from "../analysis/notes";
export type Attempt = {
  id: string;
  date: string;
  track: Track;
  targetHz: number;
  heardHz: number | null;
  cents: number | null;
  correct: boolean;
  rawCents?: number | null;
  octaveShift?: number;
  comparisonMode?: PitchComparisonMode;
  category?: "single" | "interval" | "triad" | "quad";
  intervalId?: string;
  targetNames?: readonly string[];
  triadLabel?: string;
  responses?: readonly (Verdict | null)[];
};
const KEY = "@duyum/progress/v1";
export type ExamResult = {
  id: string;
  date: string;
  track: Track;
  voices: 2 | 3 | 4;
  total: 10 | 20 | 25;
  correct: number;
};
export type Progress = {
  total: number;
  correct: number;
  history: Attempt[];
  exams?: ExamResult[];
};
export function appendExam(progress: Progress, exam: ExamResult): Progress {
  if (progress.exams?.some((result) => result.id === exam.id)) return progress;
  return {
    ...progress,
    exams: [exam, ...(progress.exams ?? [])].slice(0, 100),
  };
}
export const emptyProgress: Progress = { total: 0, correct: 0, history: [] };
export async function loadProgress(): Promise<Progress> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return emptyProgress;
  const p = JSON.parse(raw) as Progress;
  if (
    !Number.isInteger(p.total) ||
    !Number.isInteger(p.correct) ||
    p.correct < 0 ||
    p.total < p.correct ||
    !Array.isArray(p.history)
  )
    throw new Error("Geçersiz ilerleme verisi");
  return p;
}
export function appendAttempt(
  progress: Progress,
  track: Track,
  targetHz: number,
  verdict: Verdict | null,
): Progress {
  return {
    total: progress.total + 1,
    correct: progress.correct + (verdict?.correct ? 1 : 0),
    history: [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        date: new Date().toISOString(),
        track,
        targetHz,
        heardHz: verdict?.hz ?? null,
        cents: verdict?.cents ?? null,
        correct: verdict?.correct ?? false,
        rawCents: verdict?.rawCents ?? null,
        octaveShift: verdict?.octaveShift ?? 0,
        comparisonMode: verdict?.mode,
      },
      ...progress.history,
    ].slice(0, 100),
  };
}
export const saveProgress = (progress: Progress) =>
  AsyncStorage.setItem(KEY, JSON.stringify(progress));
export function appendIntervalAttempt(
  progress: Progress,
  track: Track,
  pair: IntervalPair,
  responses: readonly [Verdict | null, Verdict | null],
): Progress {
  const correct = responses.every((result) => result?.correct === true);
  const next = appendAttempt(
    progress,
    track,
    midiToHz(pair.midis[0]),
    responses[0],
  );
  next.correct = progress.correct + (correct ? 1 : 0);
  next.history[0] = {
    ...next.history[0]!,
    category: "interval",
    intervalId: pair.id,
    targetNames: pair.names,
    responses,
    correct,
  };
  return next;
}

export function appendTriadAttempt(
  progress: Progress,
  track: Track,
  chord: Triad,
  responses: readonly (Verdict | null)[],
): Progress {
  const correct =
    responses.length === chord.midis.length &&
    responses.every((r) => r?.correct === true);
  const next = appendAttempt(
    progress,
    track,
    midiToHz(chord.midis[0]),
    responses[0] ?? null,
  );
  next.correct = progress.correct + (correct ? 1 : 0);
  next.history[0] = {
    ...next.history[0]!,
    category: chord.midis.length === 4 ? "quad" : "triad",
    targetNames: chord.names,
    responses,
    correct,
    triadLabel: `${chord.groupId}. Grup · ${chord.label}`,
  };
  return next;
}
